/**
 * MCP Tools List
 * Centralized tool definitions for the MCP server
 * Tool implementations are in separate files, definitions are here
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js'

/**
 * Tool: Solana SPL Token Transfer
 * Transfer SPL tokens on Solana
 */
export const SOL_SPL_TOKEN_TRANSFER_TOOL: Tool = {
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

/**
 * Tool: EVM Transfer
 * Transfer native tokens on EVM chains
 */
export const EVM_TRANSFER_TOOL: Tool = {
  name: 'evm_transfer',
  description: 'Build EVM native token transfer transaction. Supports: ethereum, sepolia, bsc, bsc-testnet, polygon, arbitrum, optimism, avalanche, base, zetachain, zetachain-testnet',
  inputSchema: {
    type: 'object',
    properties: {
      fromChain: { type: 'string', description: 'Source chain identifier (ethereum, sepolia, bsc, bsc-testnet, polygon, arbitrum, optimism, avalanche, base, zetachain, zetachain-testnet)' },
      amount: { type: 'string', description: 'Amount to transfer' },
      recipient: { type: 'string', description: 'Recipient address' },
    },
    required: ['fromChain', 'amount', 'recipient']
  },
  annotations: {
    title: 'EVM Transfer',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: ERC20 Approve
 * Approve DEX router to spend ERC20 tokens
 */
export const ERC20_APPROVE_TOOL: Tool = {
  name: 'evm_erc20_approve',
  description: 'Approve a DEX router to spend ERC20 tokens. This is required before swapping tokens on DEX.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name (e.g., ethereum, bsc, polygon)',
        enum: ['ethereum', 'ethereum-sepolia', 'bsc', 'bsc-testnet', 'polygon', 'arbitrum', 'optimism', 'avalanche', 'base'],
      },
      tokenSymbol: {
        type: 'string',
        description: 'Token symbol to approve (e.g., USDC, WETH, DAI)',
      },
      amount: {
        type: 'string',
        description: 'Amount to approve (use "unlimited" for infinite approval, or specific amount)',
        default: 'unlimited',
      },
    },
    required: ['chain', 'tokenSymbol'],
  },
  annotations: {
    title: 'Approve ERC20 Token',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: ERC20 Transfer
 * Transfer ERC20 tokens to another address
 */
export const ERC20_TRANSFER_TOOL: Tool = {
  name: 'evm_erc20_transfer',
  description: 'Transfer ERC20 tokens to another address on the same chain. Only supports pre-configured tokens.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name (e.g., ethereum, bsc, polygon)',
        enum: ['ethereum', 'ethereum-sepolia', 'bsc', 'bsc-testnet', 'polygon', 'arbitrum', 'optimism', 'avalanche', 'base'],
      },
      tokenSymbol: {
        type: 'string',
        description: 'Token symbol to transfer (e.g., USDC, WETH, DAI)',
      },
      recipient: {
        type: 'string',
        description: 'Recipient address (0x...)',
      },
      amount: {
        type: 'string',
        description: 'Amount to transfer (e.g., "100" for 100 tokens)',
      },
    },
    required: ['chain', 'tokenSymbol', 'recipient', 'amount'],
  },
  annotations: {
    title: 'Transfer ERC20 Token',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: DEX Swap
 * Swap tokens on DEX (Uniswap, PancakeSwap, etc.)
 */
export const DEX_SWAP_TOOL: Tool = {
  name: 'evm_dex_swap',
  description: 'Swap tokens on DEX (Uniswap V2, PancakeSwap, QuickSwap, etc.). Supports pre-configured tokens only. Slippage is set to 3%.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name (e.g., ethereum, bsc, polygon)',
        enum: ['ethereum', 'ethereum-sepolia', 'bsc', 'bsc-testnet', 'polygon', 'arbitrum', 'optimism', 'avalanche', 'base'],
      },
      fromToken: {
        type: 'string',
        description: 'Input token symbol (e.g., USDC, WETH)',
      },
      toToken: {
        type: 'string',
        description: 'Output token symbol (e.g., DAI, WETH)',
      },
      amount: {
        type: 'string',
        description: 'Amount to swap (e.g., "100" for 100 tokens)',
      },
      recipient: {
        type: 'string',
        description: 'Recipient address for output tokens (optional, defaults to sender)',
      },
    },
    required: ['chain', 'fromToken', 'toToken', 'amount'],
  },
  annotations: {
    title: 'Swap Tokens on DEX',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: Solana Transfer
 * Transfer SOL on Solana network
 */
export const SOL_TRANSFER_TOOL: Tool = {
  name: 'sol_transfer',
  description: 'Build Solana SOL transfer transaction',
  inputSchema: {
    type: 'object',
    properties: {
      amount: { type: 'string', description: 'Amount of SOL to transfer' },
      recipient: { type: 'string', description: 'Recipient Solana address' },
    },
    required: ['amount', 'recipient']
  },
  annotations: {
    title: 'Solana Transfer',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: ZetaChain Native Transfer
 * Transfer native ZETA tokens on ZetaChain itself
 */
export const ZETA_TRANSFER_TOOL: Tool = {
  name: 'zeta_transfer',
  description: 'Build ZetaChain native ZETA transfer transaction (on ZetaChain only, not cross-chain)',
  inputSchema: {
    type: 'object',
    properties: {
      amount: { type: 'string', description: 'Amount of ZETA to transfer' },
      recipient: { type: 'string', description: 'Recipient address on ZetaChain' },
    },
    required: ['amount', 'recipient']
  },
  annotations: {
    title: 'ZetaChain Native Transfer',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: Deposit to ZetaChain
 * Scenario 1: Other Chain → ZetaChain
 * Deposit native tokens from any connected chain to ZetaChain
 * User receives ZRC-20 tokens on ZetaChain
 */
export const ZETA_DEPOSIT_TOOL: Tool = {
  name: 'zeta_deposit',
  description: `Deposit tokens from any connected chain to ZetaChain.

Flow: Source Chain → ZetaChain
- User sends native tokens on source chain (ETH, BNB, SOL, etc.)
- User receives ZRC-20 wrapped tokens on ZetaChain

Supports both EVM chains (Ethereum, BSC, Polygon, etc.) and Solana.

Example: Deposit 0.5 BNB from BSC to ZetaChain → Receive 0.5 ZRC-20 BNB on ZetaChain`,
  inputSchema: {
    type: 'object',
    properties: {
      fromChain: { 
        type: 'string', 
        description: 'Source chain to deposit from (ethereum, sepolia, bsc, bsc-testnet, polygon, solana, etc.)' 
      },
      amount: { 
        type: 'string', 
        description: 'Amount of native token to deposit' 
      },
      recipient: { 
        type: 'string', 
        description: 'Recipient address on ZetaChain (EVM address format)' 
      },
    },
    required: ['fromChain', 'amount', 'recipient']
  },
  annotations: {
    title: 'Deposit to ZetaChain',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: Withdraw from ZetaChain
 * Scenario 2: ZetaChain → Other Chain
 * Withdraw ZRC-20 tokens from ZetaChain to any connected chain
 * User receives native tokens on the target chain
 */
export const ZETA_WITHDRAW_TOOL: Tool = {
  name: 'zeta_withdraw',
  description: `Withdraw tokens from ZetaChain to any connected chain.

Flow: ZetaChain → Target Chain
- User burns ZRC-20 tokens on ZetaChain
- User receives native tokens on target chain (ETH, BNB, SOL, etc.)

Supports both EVM chains (Ethereum, BSC, Polygon, etc.) and Solana.

IMPORTANT: You must specify the ZRC-20 token address in targetToken parameter.

Example: Withdraw 0.5 ZRC-20 BNB from ZetaChain to BSC → Receive 0.5 BNB on BSC`,
  inputSchema: {
    type: 'object',
    properties: {
      toChain: { 
        type: 'string', 
        description: 'Target chain to withdraw to (ethereum, bsc, polygon, solana, etc.)' 
      },
      amount: { 
        type: 'string', 
        description: 'Amount of ZRC-20 tokens to withdraw' 
      },
      recipient: { 
        type: 'string', 
        description: 'Recipient address on target chain (EVM address or Solana public key)' 
      },
      targetToken: {
        type: 'string',
        description: 'ZRC-20 token address on ZetaChain (required for withdraw)',
      },
    },
    required: ['toChain', 'amount', 'recipient', 'targetToken']
  },
  annotations: {
    title: 'Withdraw from ZetaChain',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: Cross-Chain via ZetaChain
 * Scenario 3: Other Chain → Other Chain (via ZetaChain)
 * Transfer tokens between two non-ZetaChain chains
 * Uses ZetaChain as intermediary bridge
 */
export const ZETA_CROSS_CHAIN_TOOL: Tool = {
  name: 'zeta_cross_chain',
  description: `Direct cross-chain transfer between two non-ZetaChain chains.

Flow: Source Chain → ZetaChain → Target Chain (automatic)
- User sends native tokens on source chain
- ZetaChain receives, swaps (if needed), and forwards to target chain
- User receives tokens on target chain

This is a single transaction that completes the entire cross-chain flow automatically.

REQUIRES: Universal App contract deployment on ZetaChain
REQUIRES: targetToken (ZRC-20 address) for the intermediate swap

Supports: EVM ↔ EVM, EVM ↔ Solana, Solana ↔ Solana (limited)

Example: Transfer 0.5 ETH from Ethereum to BSC → Receive BNB on BSC`,
  inputSchema: {
    type: 'object',
    properties: {
      fromChain: { 
        type: 'string', 
        description: 'Source chain (ethereum, bsc, polygon, etc.)' 
      },
      toChain: { 
        type: 'string', 
        description: 'Target chain (ethereum, bsc, polygon, solana, etc.)' 
      },
      amount: { 
        type: 'string', 
        description: 'Amount of native token to transfer from source chain' 
      },
      recipient: { 
        type: 'string', 
        description: 'Recipient address on target chain' 
      },
      targetToken: {
        type: 'string',
        description: 'ZRC-20 token address on ZetaChain for intermediate swap (required)',
      },
    },
    required: ['fromChain', 'toChain', 'amount', 'recipient', 'targetToken']
  },
  annotations: {
    title: 'Cross-Chain via ZetaChain',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: Smart Cross-Chain Router
 * Automatically determines the best cross-chain method
 * Routes to: deposit, withdraw, or cross-chain based on fromChain and toChain
 */
export const ZETA_SMART_ROUTER_TOOL: Tool = {
  name: 'zeta_smart_router',
  description: `Smart cross-chain router with automatic scenario detection.

Automatically determines the best route:
1. If toChain is ZetaChain → Calls zeta_deposit
2. If fromChain is ZetaChain → Calls zeta_withdraw  
3. If neither is ZetaChain → Calls zeta_cross_chain

This is a convenience tool that intelligently routes to the appropriate cross-chain method.

Supported chains: ethereum, sepolia, bsc, bsc-testnet, polygon, arbitrum, optimism, avalanche, base, solana, zetachain, zetachain-testnet`,
  inputSchema: {
    type: 'object',
    properties: {
      from: { 
        type: 'string', 
        description: 'Current wallet address (sender). If recipient is not specified, this address will be used as recipient.' 
      },
      fromChain: { 
        type: 'string', 
        description: 'Source chain (optional if current chain context is available)' 
      },
      toChain: { 
        type: 'string', 
        description: 'Target chain (required)' 
      },
      amount: { 
        type: 'string', 
        description: 'Amount to transfer' 
      },
      recipient: { 
        type: 'string', 
        description: 'Recipient address on target chain (optional, defaults to sender address if not specified)' 
      },
      targetToken: { 
        type: 'string', 
        description: 'ZRC-20 token address (required for withdraw and cross-chain scenarios)' 
      },
    },
    required: ['amount', 'from']
  },
  annotations: {
    title: 'Smart Cross-Chain Router',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: Check ZRC20 Allowance
 * Check if user has sufficient allowance for gas fee payment
 */
export const ZRC20_CHECK_ALLOWANCE_TOOL: Tool = {
  name: 'zrc20_check_allowance',
  description: 'Check ZRC20 token allowance for gas fee payment. Returns current allowance, gas fee estimate, and whether approval is needed.',
  inputSchema: {
    type: 'object',
    properties: {
      zrc20TokenAddress: {
        type: 'string',
        description: 'ZRC20 token contract address on ZetaChain',
      },
      userAddress: {
        type: 'string',
        description: 'User wallet address to check allowance for',
      },
      requiredAmount: {
        type: 'string',
        description: 'Required amount for withdraw (in ether units, e.g., "0.1")',
      },
    },
    required: ['zrc20TokenAddress', 'userAddress', 'requiredAmount'],
  },
  annotations: {
    title: 'Check ZRC20 Allowance',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
}

/**
 * Tool: Get Token Price
 * Query real-time token prices
 */
export const GET_TOKEN_PRICE_TOOL: Tool = {
  name: 'get_token_price',
  description: 'Get real-time token price in USD. Supports major tokens like ETH, BTC, USDT, USDC, etc.',
  inputSchema: {
    type: 'object',
    properties: {
      token: {
        type: 'string',
        description: 'Token symbol (e.g., ETH, BTC, SOL, USDT)',
      },
      chain: {
        type: 'string',
        description: 'Chain name (e.g., ethereum, solana, bitcoin)',
        enum: ['ethereum', 'solana', 'bitcoin', 'polygon', 'arbitrum', 'optimism', 'base'],
      },
    },
    required: ['token'],
  },
  annotations: {
    title: 'Get Token Price',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
}

/**
 * Tool: Get Protocol Metadata (AAVE)
 * Get AAVE protocol information including contracts and functions
 */
export const GET_PROTOCOL_METADATA_TOOL: Tool = {
  name: 'aave_get_protocol_metadata',
  description: 'Get AAVE v3 protocol metadata including contract addresses, available functions, and common tokens. Use this to explore AAVE capabilities on different chains.',
  inputSchema: {
    type: 'object',
    properties: {
      protocol: {
        type: 'string',
        description: 'Protocol name (currently only "aave" is supported)',
        enum: ['aave'],
      },
      chain: {
        type: 'string',
        description: 'Chain name for AAVE deployment',
        enum: ['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'avalanche', 'bnb', 'scroll', 'zksync', 'gnosis'],
      },
    },
    required: ['protocol'],
  },
  annotations: {
    title: 'Get AAVE Protocol Metadata',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
}

/**
 * Tool: AAVE Supply
 * Supply assets to AAVE to earn interest
 */
export const AAVE_SUPPLY_TOOL: Tool = {
  name: 'aave_supply',
  description: 'Supply (deposit/stake) assets to AAVE v3 to earn interest. Supports native ETH, token symbols (WETH, USDC, DAI, etc.) or token addresses. User will receive aTokens (e.g., aWETH for ETH deposits) as interest-bearing deposit certificates.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name for AAVE operation',
        enum: ['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'avalanche', 'bnb', 'scroll', 'zksync', 'gnosis'],
      },
      asset: {
        type: 'string',
        description: 'Asset to supply - use "ETH" for native ETH, token symbol like "WETH"/"USDC"/"DAI", or full token contract address (0x...)',
      },
      amount: {
        type: 'string',
        description: 'Amount to supply in ether units (e.g., "0.5" for 0.5 ETH, "100" for 100 USDC)',
      },
      onBehalfOf: {
        type: 'string',
        description: 'Address that will receive the aTokens (optional, defaults to sender)',
      },
    },
    required: ['chain', 'asset', 'amount'],
  },
  annotations: {
    title: 'Supply to AAVE',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: AAVE Withdraw
 * Withdraw supplied assets from AAVE
 */
export const AAVE_WITHDRAW_TOOL: Tool = {
  name: 'aave_withdraw',
  description: 'Withdraw (unstake) supplied assets from AAVE v3. Burns aTokens and returns underlying assets with earned interest. Supports aToken symbols (AWETH, AUSDC) which auto-convert to underlying assets.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name for AAVE operation',
        enum: ['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'avalanche', 'bnb', 'scroll', 'zksync', 'gnosis'],
      },
      asset: {
        type: 'string',
        description: 'Asset to withdraw - use "ETH"/"WETH" for native ETH, aToken symbol like "AWETH" (auto-converts to WETH), token symbol like "USDC", or token address (0x...)',
      },
      amount: {
        type: 'string',
        description: 'Amount to withdraw in ether units, or "max" to withdraw all deposited assets including interest',
      },
      to: {
        type: 'string',
        description: 'Address to receive the withdrawn assets (REQUIRED - use currentWalletAddress)',
      },
    },
    required: ['chain', 'asset', 'amount', 'to'],
  },
  annotations: {
    title: 'Withdraw from AAVE',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: AAVE Borrow
 * Borrow assets from AAVE using collateral
 */
export const AAVE_BORROW_TOOL: Tool = {
  name: 'aave_borrow',
  description: 'Borrow assets from AAVE v3 using supplied collateral. IMPORTANT: Must have existing collateral (via aave_supply) with sufficient health factor (>1.0). Borrowed amount must be less than collateral value * LTV ratio.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name for AAVE operation',
        enum: ['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'avalanche', 'bnb', 'scroll', 'zksync', 'gnosis'],
      },
      asset: {
        type: 'string',
        description: 'Asset to borrow - use "ETH"/"WETH" for native ETH, token symbol like "USDC"/"DAI", or token address (0x...)',
      },
      amount: {
        type: 'string',
        description: 'Amount to borrow in ether units (e.g., "100" for 100 USDC). Must keep health factor >1.0',
      },
      interestRateMode: {
        type: 'string',
        description: 'Interest rate mode: "stable" (fixed rate) or "variable" (floating rate)',
        enum: ['stable', 'variable'],
      },
      onBehalfOf: {
        type: 'string',
        description: 'Address that will incur the debt (optional, defaults to sender)',
      },
    },
    required: ['chain', 'asset', 'amount', 'interestRateMode'],
  },
  annotations: {
    title: 'Borrow from AAVE',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * Tool: AAVE Repay
 * Repay borrowed assets to AAVE
 */
export const AAVE_REPAY_TOOL: Tool = {
  name: 'aave_repay',
  description: 'Repay borrowed assets to AAVE v3. Reduces or clears debt position, allowing withdrawal of more collateral. Use "max" to repay full debt including accrued interest.',
  inputSchema: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        description: 'Chain name for AAVE operation',
        enum: ['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'avalanche', 'bnb', 'scroll', 'zksync', 'gnosis'],
      },
      asset: {
        type: 'string',
        description: 'Asset to repay - use "ETH"/"WETH" for native ETH, token symbol like "USDC"/"DAI", or token address (0x...)',
      },
      amount: {
        type: 'string',
        description: 'Amount to repay in ether units, or "max" to repay all debt including accrued interest',
      },
      interestRateMode: {
        type: 'string',
        description: 'Interest rate mode of the debt: "stable" or "variable"',
        enum: ['stable', 'variable'],
      },
      onBehalfOf: {
        type: 'string',
        description: 'Address whose debt will be repaid (optional, defaults to sender)',
      },
    },
    required: ['chain', 'asset', 'amount', 'interestRateMode'],
  },
  annotations: {
    title: 'Repay to AAVE',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}

/**
 * All available MCP tools
 * This is the single source of truth for tool definitions
 */
export const ALL_TOOLS: Tool[] = [
  // EVM Native Token Transfer
  EVM_TRANSFER_TOOL,
  
  // Solana Transfer
  SOL_TRANSFER_TOOL,
  SOL_SPL_TOKEN_TRANSFER_TOOL,
  
  // ZetaChain Operations
  ZETA_TRANSFER_TOOL,          // Native ZETA transfer on ZetaChain
  ZETA_DEPOSIT_TOOL,           // Scenario 1: Other → ZetaChain
  ZETA_WITHDRAW_TOOL,          // Scenario 2: ZetaChain → Other
  ZETA_CROSS_CHAIN_TOOL,       // Scenario 3: Other → Other (via ZetaChain)
  ZETA_SMART_ROUTER_TOOL,      // Smart router (auto-detects scenario)
  
  // ERC20 Token Operations
  ERC20_APPROVE_TOOL,
  ERC20_TRANSFER_TOOL,
  DEX_SWAP_TOOL,
  
  // AAVE Operations
  GET_PROTOCOL_METADATA_TOOL,
  AAVE_SUPPLY_TOOL,
  AAVE_WITHDRAW_TOOL,
  AAVE_BORROW_TOOL,
  AAVE_REPAY_TOOL,
  
  // Query Tools
  ZRC20_CHECK_ALLOWANCE_TOOL,
  GET_TOKEN_PRICE_TOOL,
]

/**
 * Tool categories for documentation and organization
 */
export const TOOL_CATEGORIES = {
  NATIVE_TRANSFER: [
    'evm_transfer',
    'sol_transfer',
    'zeta_transfer',
  ],
  
  CROSS_CHAIN: [
    'zeta_deposit',        // Other → ZetaChain
    'zeta_withdraw',       // ZetaChain → Other
    'zeta_cross_chain',    // Other → Other (via ZetaChain)
    'zeta_smart_router',   // Auto-router
  ],
  
  ERC20_OPERATIONS: [
    'evm_erc20_approve',
    'evm_erc20_transfer',
    'evm_dex_swap',
  ],
  
  SOLANA_OPERATIONS: [
    'sol_spl_token_transfer',
  ],
  
  QUERY: [
    'get_token_price',
  ],
}

/**
 * Get tools by category
 */
export function getToolsByCategory(category: keyof typeof TOOL_CATEGORIES) {
  const toolNames = TOOL_CATEGORIES[category]
  return ALL_TOOLS.filter(tool => toolNames.includes(tool.name))
}

/**
 * Get tool by name
 */
export function getToolByName(name: string) {
  return ALL_TOOLS.find(tool => tool.name === name)
}

/**
 * Check if a tool exists
 */
export function isValidTool(name: string): boolean {
  return ALL_TOOLS.some(tool => tool.name === name)
}
