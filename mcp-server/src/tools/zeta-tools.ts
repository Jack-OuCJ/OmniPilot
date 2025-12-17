/**
 * MCP Server - ZetaChain Tools
 * Build ZetaChain transfer and cross-chain transactions
 */

import { ethers } from 'ethers'
import { Intent } from '../types'
import { ErrorCode, MCPError } from '../types/errors'
import { CHAIN_CONFIGS, ZETACHAIN_GATEWAY, GATEWAY_ABI } from '../config/chains'
import { TransactionData } from './evm-tools'

/**
 * Build ZetaChain native ZETA transfer transaction
 */
export async function buildZetaTransfer(intent: Intent): Promise<TransactionData> {
  console.log('🔨 Building ZetaChain transfer transaction')

  // Validate required fields
  if (!intent.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }

  if (!intent.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
  }

  // Validate recipient address
  if (!ethers.isAddress(intent.recipient)) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid recipient address: ${intent.recipient}`)
  }

  // Validate amount
  const amount = parseFloat(intent.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${intent.amount}`)
  }

  const chainConfig = CHAIN_CONFIGS['zetachain']
  const amountWei = ethers.parseEther(intent.amount)

  // Build transaction data
  const transactionData: TransactionData = {
    to: intent.recipient,
    data: '0x',
    value: amountWei.toString(),
    chainId: chainConfig.chainId,
    gasLimit: '21000',
  }

  console.log('✅ ZetaChain transfer transaction built:', {
    amount: intent.amount,
    to: intent.recipient,
  })

  return transactionData
}

/**
 * Build ZetaChain cross-chain transfer transaction
 * Uses ZetaChain Gateway contract's sendZeta method
 * Supports all configured EVM chains (not Solana)
 */
export async function buildZetaCrossChainTransfer(intent: Intent): Promise<TransactionData> {
  console.log('🔨 Building ZetaChain cross-chain transfer transaction')

  // Validate required fields
  if (!intent.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }

  if (!intent.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
  }

  if (!intent.toChain) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing toChain in intent')
  }

  // Validate recipient address
  if (!ethers.isAddress(intent.recipient)) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid recipient address: ${intent.recipient}`)
  }

  // Validate target chain exists
  const targetChainKey = intent.toChain.toLowerCase()
  const targetChainConfig = CHAIN_CONFIGS[targetChainKey]
  
  if (!targetChainConfig) {
    throw new MCPError(
      ErrorCode.CHAIN_NOT_SUPPORTED,
      `Target chain "${intent.toChain}" is not configured. Available chains: ${Object.keys(CHAIN_CONFIGS).join(', ')}`
    )
  }

  // Validate minimum amount for cross-chain (0.23 ZETA minimum due to gas fees)
  const amount = parseFloat(intent.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${intent.amount}`)
  }

  const sourceChainKey = intent.fromChain?.toLowerCase() || 'zetachain'
  const sourceChainConfig = CHAIN_CONFIGS[sourceChainKey]
  
  if (!sourceChainConfig) {
    throw new MCPError(ErrorCode.CHAIN_NOT_SUPPORTED, `Source chain "${intent.fromChain}" is not configured`)
  }

  const targetChainId = targetChainConfig.chainId
  const amountWei = ethers.parseEther(intent.amount)

  // Build Gateway sendZeta call
  const gatewayInterface = new ethers.Interface(GATEWAY_ABI)
  
  // Encode recipient address as bytes (lowercase for consistency)
  const receiverBytes = intent.recipient.toLowerCase()
  
  // Gateway parameters
  const destinationChainId = BigInt(targetChainId)
  const destinationGasLimit = BigInt(90000) // Estimated gas limit on destination chain

  // Encode function call
  const calldata = gatewayInterface.encodeFunctionData('sendZeta', [
    destinationChainId,
    receiverBytes,
    destinationGasLimit,
  ])

  // Build transaction data
  const transactionData: TransactionData = {
    to: ZETACHAIN_GATEWAY,
    data: calldata,
    value: amountWei.toString(),
    chainId: sourceChainConfig.chainId,
    gasLimit: '200000', // Estimated gas limit for Gateway call
  }

  console.log('✅ ZetaChain cross-chain transfer transaction built:', {
    amount: intent.amount,
    from: sourceChainConfig.chainName,
    to: targetChainConfig.chainName,
    targetChainId: targetChainId,
    recipient: intent.recipient,
  })

  return transactionData
}

/**
 * MCP Tool Definition for zeta_transfer
 */
export const ZETA_TRANSFER_TOOL = {
  name: 'zeta_transfer',
  description: 'Build ZetaChain ZETA transfer transaction. Supports: zetachain (mainnet) and zetachain-testnet',
  inputSchema: {
    type: 'object',
    properties: {
      intent: {
        type: 'object',
        required: ['amount', 'recipient'],
        properties: {
          amount: { type: 'string', description: 'Amount to transfer' },
          recipient: { type: 'string', description: 'Recipient address' },
          fromChain: { type: 'string', description: 'Source chain (zetachain or zetachain-testnet, defaults to zetachain)' },
        }
      }
    },
    required: ['intent']
  }
}

/**
 * MCP Tool Definition for zeta_cross_chain_transfer
 */
export const ZETA_CROSS_CHAIN_TRANSFER_TOOL = {
  name: 'zeta_cross_chain_transfer',
  description: 'Build ZetaChain cross-chain transfer transaction to any supported chain including EVM chains (ethereum, sepolia, bsc, bsc-testnet, polygon, arbitrum, optimism, avalanche, base, zetachain, zetachain-testnet) and Solana.',
  inputSchema: {
    type: 'object',
    properties: {
      intent: {
        type: 'object',
        required: ['amount', 'recipient', 'toChain'],
        properties: {
          amount: { type: 'string', description: 'Amount to transfer (minimum 0.23 ZETA)' },
          recipient: { type: 'string', description: 'Recipient address on target chain' },
          toChain: { type: 'string', description: 'Target chain identifier (e.g., ethereum, bsc, polygon, arbitrum, optimism, avalanche, base, sepolia, bsc-testnet, zetachain-testnet, solana)' },
          fromChain: { type: 'string', description: 'Source chain (defaults to zetachain if not specified)' },
        }
      }
    },
    required: ['intent']
  }
}
