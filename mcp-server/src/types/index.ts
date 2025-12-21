/**
 * MCP Server - Type definitions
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
  | 'cross_chain_transfer'  // Cross-chain transfer
  | 'swap'                  // Cross-chain token swap

export interface Intent {
  action: ActionType
  fromChain?: Chain
  toChain?: Chain
  fromToken?: string        // Token symbol (ETH, BNB, SOL, ZETA, etc.)
  toToken?: string          // Token symbol (ETH, BNB, SOL, ZETA, etc.)
  targetToken?: string      // ZRC-20 token address on ZetaChain (for swaps)
  amount?: string
  recipient?: string
  additionalParams?: Record<string, unknown>
  
  // ERC20 specific fields
  chain?: string            // Single chain for ERC20 operations
  tokenSymbol?: string      // Token symbol for ERC20 operations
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

/**
 * ZetaChain Gateway RevertOptions structure
 * Used in all Gateway function calls for handling transaction failures
 */
export interface RevertOptions {
  revertAddress: string    // Address to receive funds if transaction fails
  callOnRevert: boolean    // Whether to call a contract on revert
  abortAddress: string     // Abort address (usually zero address)
  revertMessage: string    // Message to pass on revert (hex encoded)
  onRevertGasLimit: bigint // Gas limit for revert call
}

/**
 * Tool names - must match the tool definitions
 */
export type ToolName = 
  | 'evm_transfer'
  | 'sol_transfer'
  | 'sol_spl_token_transfer'
  | 'zeta_transfer'
  | 'zeta_cross_chain_transfer'
  | 'zeta_swap'
  | 'evm_erc20_approve'
  | 'evm_erc20_transfer'
  | 'evm_dex_swap'

/**
 * Tool handler function type
 * Tool handlers now accept direct parameters without intent wrapping
 */
export interface ToolHandler {
  (args: any): Promise<any>
}

/**
 * Tool parameters interface (replaces Intent for tool handlers)
 * Each tool can accept a subset of these parameters
 */
export interface ToolParams {
  // Action type
  action?: ActionType
  
  // Chain parameters
  fromChain?: Chain
  toChain?: Chain
  chain?: string
  
  // Token parameters
  fromToken?: string
  toToken?: string
  targetToken?: string
  tokenSymbol?: string
  
  // Transaction parameters
  amount?: string
  recipient?: string
  
  // SPL Token specific (Solana)
  tokenMint?: string
  
  // Additional parameters
  additionalParams?: Record<string, unknown>
  
  // Legacy fields (for backward compatibility)
  [key: string]: any
}
