/**
 * OmniPilot - ZetaChain Cross-chain Operations with wagmi
 * Supports ZetaChain -> BSC ZETA cross-chain transfer
 */

import { Intent } from '../types/intent'
import type { WalletClient } from 'viem'
import { parseEther, isAddress, getContract, createPublicClient, http } from 'viem'
import { zetachain } from './walletConfig'

/**
 * Get ZetaChain Gateway contract address
 * Read from environment variable (client-side uses NEXT_PUBLIC_ prefix)
 */
function getZetaChainGateway(): `0x${string}` {
  // Client-side code, using NEXT_PUBLIC_ prefix environment variable
  // Gateway address is not sensitive information, can be public
  return (process.env.NEXT_PUBLIC_ZETACHAIN_GATEWAY || '0xF0a3F93Ed1B126142E61423F9546bf1323Ff82DF') as `0x${string}`
}

/**
 * GatewayZEVM contract ABI
 */
const GATEWAY_ABI = [
  {
    inputs: [
      { name: 'destinationChainId', type: 'uint256' },
      { name: 'destinationAddress', type: 'bytes' },
      { name: 'destinationGasLimit', type: 'uint256' }
    ],
    name: 'sendZeta',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [{ name: '', type: 'uint256' }],
    name: 'availableChainIds',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

/**
 * BSC chain ID
 */
const BSC_CHAIN_ID = 56n

/**
 * Minimum cross-chain amount (BSC network fee about 0.22 ZETA)
 */
const MIN_CROSS_CHAIN_AMOUNT = parseEther('0.23')

/**
 * Execute cross-chain transfer using ZetaChain (ZetaChain -> BSC)
 */
export async function zetaChainCrossChainTransfer(
  intent: Intent,
  walletClient: WalletClient,
  switchChain?: any
): Promise<string> {
  console.log('🔍 ZetaChain cross-chain transfer:', intent)

  // Validate cross-chain route (mainnet or testnet)
  const validFromChains = ['zetachain', 'zetachain-testnet']
  const validToChains = ['bsc', 'bsc-testnet']
  
  if (!validFromChains.includes(intent.fromChain || '') || !validToChains.includes(intent.toChain || '')) {
    throw new Error('Cross-chain currently only supports ZetaChain/ZetaChain-Testnet -> BSC/BSC-Testnet')
  }

  if (!intent.amount) {
    throw new Error('Missing transfer amount')
  }

  // Ensure connected to ZetaChain
  if (walletClient.chain?.id !== zetachain.id && switchChain) {
    await switchChain({ chainId: zetachain.id })
    // Wait for chain switch
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  // Get user address and recipient address
  const userAddress = walletClient.account?.address
  if (!userAddress) {
    throw new Error('Wallet account not found')
  }
  
  const recipientAddress = intent.recipient || userAddress

  // Validate recipient address format
  if (!isAddress(recipientAddress)) {
    throw new Error(`Invalid recipient address format: ${recipientAddress}`)
  }

  // Convert amount
  const amount = parseEther(intent.amount)

  // Check minimum amount
  if (amount < MIN_CROSS_CHAIN_AMOUNT) {
    throw new Error(
      `Cross-chain amount too small, minimum required: 0.23 ZETA (BSC network fee about 0.22 ZETA)`
    )
  }

  // Create public client for read operations
  const publicClient = createPublicClient({
    chain: zetachain,
    transport: http(),
  })

  // Check balance
  const balance = await publicClient.getBalance({ address: userAddress })
  const gasEstimate = BigInt(200000) // Estimated gas limit
  const feeData = await publicClient.estimateFeesPerGas()
  const gasFee = gasEstimate * (feeData.gasPrice || BigInt(10000100000))
  const requiredAmount = amount + gasFee

  if (balance < requiredAmount) {
    throw new Error(
      `Insufficient balance. Required: ${(Number(requiredAmount) / 1e18).toFixed(6)} ZETA, Current: ${(Number(balance) / 1e18).toFixed(6)} ZETA`
    )
  }

  // Get Gateway contract address
  const gatewayAddress = getZetaChainGateway()
  console.log('Using ZetaChain Gateway address:', gatewayAddress)

  // Create contract instance for reading
  const gatewayContract = getContract({
    address: gatewayAddress,
    abi: GATEWAY_ABI,
    client: publicClient,
  })

  // Check if target chain is in whitelist
  const isChainAvailable = await gatewayContract.read.availableChainIds([BSC_CHAIN_ID])
  if (!isChainAvailable) {
    throw new Error('BSC chain not in ZetaChain Gateway whitelist')
  }

  // Encode recipient address as bytes (20 bytes)
  const receiverBytes = recipientAddress.toLowerCase() as `0x${string}`

  // Call sendZeta
  const destinationGasLimit = 90000n // Target chain gas limit
  const txGasLimit = 200000n

  console.log('Calling sendZeta with params:', {
    destinationChainId: BSC_CHAIN_ID.toString(),
    destinationAddress: receiverBytes,
    destinationGasLimit: destinationGasLimit.toString(),
    amount: intent.amount,
  })

  const txHash = await walletClient.writeContract({
    account: userAddress,
    address: gatewayAddress,
    abi: GATEWAY_ABI,
    functionName: 'sendZeta',
    args: [BSC_CHAIN_ID, receiverBytes, destinationGasLimit],
    value: amount,
    gas: txGasLimit,
    chain: zetachain,
  })

  console.log('✅ Cross-chain transfer transaction sent:', txHash)

  return txHash
}

