/**
 * MCP Server - EVM Tools
 * Build transactions for EVM-compatible chains
 */

import { ethers } from 'ethers'
import { Intent } from '../types'
import { ErrorCode, MCPError } from '../types/errors'
import { CHAIN_CONFIGS } from '../config/chains'

export interface TransactionData {
  to: string
  data: string
  value: string
  chainId: number
  gasLimit: string
}

/**
 * Build EVM native token transfer transaction
 * Supports: Ethereum, BSC, Polygon, Arbitrum, Optimism, etc.
 */
export async function buildEvmTransfer(intent: Intent): Promise<TransactionData> {
  console.log('🔨 Building EVM transfer transaction')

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

  // Get chain config
  const chainKey = intent.fromChain?.toLowerCase()
  if (!chainKey || !CHAIN_CONFIGS[chainKey]) {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      `Chain "${intent.fromChain}" is not configured. Available chains: ${Object.keys(CHAIN_CONFIGS).join(', ')}`
    )
  }

  const chainConfig = CHAIN_CONFIGS[chainKey]
  const amountWei = ethers.parseEther(intent.amount)

  // Build transaction data
  const transactionData: TransactionData = {
    to: intent.recipient,
    data: '0x', // Native token transfer has no data
    value: amountWei.toString(),
    chainId: chainConfig.chainId,
    gasLimit: '21000', // Standard gas limit for native transfer
  }

  console.log('✅ EVM transfer transaction built:', {
    chain: intent.fromChain,
    amount: intent.amount,
    to: intent.recipient,
  })

  return transactionData
}

/**
 * MCP Tool Definition for evm_transfer
 */
export const EVM_TRANSFER_TOOL = {
  name: 'evm_transfer',
  description: 'Build EVM native token transfer transaction. Supports: ethereum, sepolia, bsc, bsc-testnet, polygon, arbitrum, optimism, avalanche, base, zetachain, zetachain-testnet',
  inputSchema: {
    type: 'object',
    properties: {
      intent: {
        type: 'object',
        required: ['fromChain', 'amount', 'recipient'],
        properties: {
          fromChain: { type: 'string', description: 'Source chain identifier (ethereum, sepolia, bsc, bsc-testnet, polygon, arbitrum, optimism, avalanche, base, zetachain, zetachain-testnet)' },
          amount: { type: 'string', description: 'Amount to transfer' },
          recipient: { type: 'string', description: 'Recipient address' },
        }
      }
    },
    required: ['intent']
  }
}
