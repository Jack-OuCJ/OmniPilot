/**
 * Multi-Chain Intent Type Definitions
 * Supports all configured chains with mainnet/testnet
 */

export type Chain = 
  | 'ethereum'          // Ethereum Mainnet
  | 'sepolia'           // Ethereum Sepolia Testnet
  | 'bsc'               // BNB Chain Mainnet
  | 'bsc-testnet'       // BSC Testnet
  | 'polygon'           // Polygon Mainnet
  | 'arbitrum'          // Arbitrum One
  | 'optimism'          // Optimism Mainnet
  | 'avalanche'         // Avalanche C-Chain
  | 'base'              // Base Mainnet
  | 'zetachain'         // ZetaChain Mainnet
  | 'zetachain-testnet' // ZetaChain Testnet
  | 'solana'            // Solana Mainnet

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

