/**
 * Multi-Chain Intent Type Definitions
 * Supports ETH, BSC, ZETA with mainnet/testnet switching
 */

export type Chain = 'ethereum' | 'bsc' | 'zetachain' | 'solana'

export type ActionType = 
  | 'transfer'              // On-chain transfer
  | 'cross_chain_transfer' // Cross-chain transfer

export interface Intent {
  action: ActionType
  fromChain?: Chain
  toChain?: Chain
  fromToken?: string
  toToken?: string
  amount?: string
  recipient?: string
  additionalParams?: Record<string, unknown>
}

export interface LLMResponse {
  intent: Intent
  confidence: number
  reasoning?: string
}

