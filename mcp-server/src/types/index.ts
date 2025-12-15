/**
 * MCP Server - Type definitions
 */

export type Chain = 'zetachain' | 'bsc'

export type ActionType = 
  | 'transfer'              // On-chain transfer (ZETA transfer on ZetaChain)
  | 'cross_chain_transfer' // Cross-chain transfer (ZetaChain -> BSC)

export interface Intent {
  action: ActionType
  fromChain?: Chain
  toChain?: Chain
  fromToken?: string        // Only supports 'ZETA'
  toToken?: string          // Only supports 'ZETA'
  amount?: string
  recipient?: string
  additionalParams?: Record<string, unknown>
}

export interface UnsignedTransaction {
  chainId: number
  to: string
  data: string
  value: string
  gasLimit?: string
}

export interface TransactionRequest {
  action: 'SIGN_REQUEST'
  payload: UnsignedTransaction
  meta: {
    description: string
    intent: Intent
  }
}
