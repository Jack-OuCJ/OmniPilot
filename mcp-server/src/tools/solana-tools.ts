/**
 * MCP Server - Solana Tools
 * Build transactions for Solana chain
 */

import { Intent } from '../types'
import { ErrorCode, MCPError } from '../types/errors'

export interface SolanaTransactionData {
  type: 'SOLANA_TRANSFER'
  recipient: string
  amount: string
  decimals: number
}

/**
 * Build Solana SOL transfer transaction
 * Returns parameters needed for frontend to build and sign the transaction
 */
export async function buildSolanaTransfer(intent: Intent): Promise<SolanaTransactionData> {
  console.log('🔨 Building Solana transfer transaction')

  // Validate required fields
  if (!intent.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }

  if (!intent.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
  }

  // Validate Solana address format (basic check)
  if (intent.recipient.length < 32 || intent.recipient.length > 44) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid Solana address: ${intent.recipient}`)
  }

  // Validate amount
  const amount = parseFloat(intent.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${intent.amount}`)
  }

  // Build Solana transaction data
  const transactionData: SolanaTransactionData = {
    type: 'SOLANA_TRANSFER',
    recipient: intent.recipient,
    amount: intent.amount,
    decimals: 9, // SOL has 9 decimals
  }

  console.log('✅ Solana transfer transaction built:', {
    amount: intent.amount,
    to: intent.recipient,
  })

  return transactionData
}

/**
 * MCP Tool Definition for sol_transfer
 */
export const SOL_TRANSFER_TOOL = {
  name: 'sol_transfer',
  description: 'Build Solana SOL transfer transaction',
  inputSchema: {
    type: 'object',
    properties: {
      intent: {
        type: 'object',
        required: ['amount', 'recipient'],
        properties: {
          amount: { type: 'string', description: 'Amount to transfer' },
          recipient: { type: 'string', description: 'Recipient Solana address' },
        }
      }
    },
    required: ['intent']
  }
}
