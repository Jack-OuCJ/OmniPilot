/**
 * OmniPilot - Blockchain operations with wagmi
 * Supports ZETA Transfer and ZetaChain to BSC cross-chain
 */

import { Intent, Chain } from '../types/intent'
import type { WalletClient } from 'viem'
import { zetaChainCrossChainTransfer } from './zetachain'
import { parseEther, isAddress, createPublicClient, http } from 'viem'
import { zetachain } from './walletConfig'

/**
 * Execute on-chain operations
 */
export async function executeIntent(
  intent: Intent,
  walletClient: WalletClient,
  switchChain?: any
): Promise<string> {
  console.log('Executing intent:', intent)

  // Cross-chain transfer: ZetaChain -> BSC (mainnet or testnet)
  if (intent.action === 'cross_chain_transfer' && 
      (intent.fromChain === 'zetachain' || intent.fromChain === 'zetachain-testnet') && 
      (intent.toChain === 'bsc' || intent.toChain === 'bsc-testnet')) {
    return await zetaChainCrossChainTransfer(intent, walletClient, switchChain)
  }

  // On-chain transfer: ZETA transfer on ZetaChain (mainnet or testnet)
  if (intent.action === 'transfer' && 
      (intent.fromChain === 'zetachain' || intent.fromChain === 'zetachain-testnet')) {
    return await handleZetaTransfer(intent, walletClient, switchChain)
  }

  throw new Error(`Unsupported operation: ${intent.action}`)
}

/**
 * Handle ZETA transfer on ZetaChain
 */
async function handleZetaTransfer(
  intent: Intent,
  walletClient: WalletClient,
  switchChain?: any
): Promise<string> {
  console.log('Handling ZETA transfer:', intent)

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

  // Create public client for reading balance
  const publicClient = createPublicClient({
    chain: zetachain,
    transport: http(),
  })

  // Get balance and estimate gas
  const balance = await publicClient.getBalance({ address: userAddress })
  const gasEstimate = BigInt(21000) // Native token transfer gas limit
  const feeData = await publicClient.estimateFeesPerGas()
  const gasFee = gasEstimate * (feeData.gasPrice || feeData.maxFeePerGas || BigInt(10000100000))
  const requiredAmount = amount + gasFee

  if (balance < requiredAmount) {
    throw new Error(
      `Insufficient balance. Required: ${(Number(requiredAmount) / 1e18).toFixed(6)} ZETA, Current: ${(Number(balance) / 1e18).toFixed(6)} ZETA`
    )
  }

  // Execute transfer
  const txHash = await walletClient.sendTransaction({
    account: userAddress,
    to: recipientAddress as `0x${string}`,
    value: amount,
    chain: zetachain,
  })

  console.log('ZETA transfer transaction sent:', txHash)

  return txHash
}

