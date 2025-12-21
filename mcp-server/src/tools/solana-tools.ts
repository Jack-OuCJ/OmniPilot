/**
 * MCP Server - Solana Tools
 * Build transactions for Solana chain
 */

import { ToolParams } from '../types'
import { ErrorCode, MCPError } from '../types/errors'
import { getToken } from '../config/tokens'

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
export async function buildSolanaTransfer(args: ToolParams): Promise<SolanaTransactionData> {
  console.log('🔨 Building Solana transfer transaction')

  // Validate required fields
  if (!args.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }

  if (!args.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
  }

  // Validate Solana address format (basic check)
  if (args.recipient.length < 32 || args.recipient.length > 44) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid Solana address: ${args.recipient}`)
  }

  // Validate amount
  const amount = parseFloat(args.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${args.amount}`)
  }

  // Build Solana transaction data
  const transactionData: SolanaTransactionData = {
    type: 'SOLANA_TRANSFER',
    recipient: args.recipient,
    amount: args.amount,
    decimals: 9, // SOL has 9 decimals
  }

  console.log('✅ Solana transfer transaction built:', {
    amount: args.amount,
    to: args.recipient,
  })

  return transactionData
}

// ============================================================================
// SPL Token Operations
// ============================================================================

export interface SolanaSplTokenTransactionData {
  type: 'SOLANA_SPL_TOKEN_TRANSFER'
  tokenMint: string
  recipient: string
  amount: string
  decimals: number
  tokenSymbol: string
}

/**
 * Build Solana SPL Token transfer transaction
 * Supports: USDT, USDC, TRUMP
 * Returns parameters needed for frontend to build and sign the transaction
 */
export async function buildSolanaSplTokenTransfer(
  tokenSymbol: string,
  recipient: string,
  amount: string
): Promise<SolanaSplTokenTransactionData> {
  console.log(`🔨 Building Solana SPL Token transfer: ${tokenSymbol}`)

  // Validate token symbol
  const supportedTokens = ['USDT', 'USDC', 'TRUMP']
  const upperTokenSymbol = tokenSymbol.toUpperCase()
  
  if (!supportedTokens.includes(upperTokenSymbol)) {
    throw new MCPError(
      ErrorCode.INTENT_MISSING_PARAMS,
      `Token ${tokenSymbol} is not supported. Supported tokens: ${supportedTokens.join(', ')}`
    )
  }

  // Get token info
  const tokenInfo = getToken('solana', upperTokenSymbol)
  if (!tokenInfo) {
    throw new MCPError(
      ErrorCode.INTENT_MISSING_PARAMS,
      `Token configuration not found for ${tokenSymbol}`
    )
  }

  // Validate recipient address (basic check)
  if (recipient.length < 32 || recipient.length > 44) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid Solana address: ${recipient}`)
  }

  // Validate amount
  const amountNum = parseFloat(amount)
  if (isNaN(amountNum) || amountNum <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${amount}`)
  }

  // Build SPL Token transaction data
  const transactionData: SolanaSplTokenTransactionData = {
    type: 'SOLANA_SPL_TOKEN_TRANSFER',
    tokenMint: tokenInfo.address,
    recipient: recipient,
    amount: amount,
    decimals: tokenInfo.decimals,
    tokenSymbol: upperTokenSymbol,
  }

  console.log('✅ Solana SPL Token transfer transaction built:', {
    token: upperTokenSymbol,
    amount: amount,
    to: recipient,
    mint: tokenInfo.address,
  })

  return transactionData
}

/**
 * MCP Tool Definition for sol_spl_token_transfer
 */
export const SOL_SPL_TOKEN_TRANSFER_TOOL = {
  name: 'sol_spl_token_transfer',
  description: 'Build Solana SPL Token transfer transaction. Supports: USDT, USDC, TRUMP',
  inputSchema: {
    type: 'object',
    properties: {
      tokenSymbol: {
        type: 'string',
        description: 'Token symbol to transfer',
        enum: ['USDT', 'USDC', 'TRUMP'],
      },
      recipient: {
        type: 'string',
        description: 'Recipient Solana address',
      },
      amount: {
        type: 'string',
        description: 'Amount to transfer',
      },
    },
    required: ['tokenSymbol', 'recipient', 'amount']
  },
  annotations: {
    title: 'Solana SPL Token Transfer',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}
