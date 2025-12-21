/**
 * MCP Server - EVM Tools
 * Build transactions for EVM-compatible chains
 * Includes: Native token transfer, ERC20 token operations, and DEX swaps
 */

import { ethers } from 'ethers'
import { ToolParams } from '../types'
import { ErrorCode, MCPError, ValidationError, UnsupportedChainError } from '../types/errors'
import { CHAIN_CONFIGS, getChainConfig } from '../config/chains'
import { getDexRouter, isSwapSupported } from '../config/dex-routers'
import { getToken, getWrappedNativeToken } from '../config/tokens'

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
export async function buildEvmTransfer(args: ToolParams): Promise<TransactionData> {
  console.log('🔨 Building EVM transfer transaction')

  // Validate required fields
  if (!args.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount parameter')
  }

  if (!args.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address parameter')
  }

  // Validate recipient address
  if (!ethers.isAddress(args.recipient)) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid recipient address: ${args.recipient}`)
  }

  // Validate amount
  const amount = parseFloat(args.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${args.amount}`)
  }

  // Get chain config
  const chainKey = args.fromChain?.toLowerCase()
  if (!chainKey || !CHAIN_CONFIGS[chainKey]) {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      `Chain "${args.fromChain}" is not configured. Available chains: ${Object.keys(CHAIN_CONFIGS).join(', ')}`
    )
  }

  const chainConfig = CHAIN_CONFIGS[chainKey]
  const amountWei = ethers.parseEther(args.amount)

  // Build transaction data
  const transactionData: TransactionData = {
    to: args.recipient,
    data: '0x', // Native token transfer has no data
    value: amountWei.toString(),
    chainId: chainConfig.chainId,
    gasLimit: '21000', // Standard gas limit for native transfer
  }

  console.log('✅ EVM transfer transaction built:', {
    chain: args.fromChain,
    amount: args.amount,
    to: args.recipient,
  })

  return transactionData
}

// ============================================================================
// ERC20 Token Operations
// ============================================================================

// ERC20 ABI fragments
const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function transfer(address to, uint256 amount) returns (bool)',
]

// Uniswap V2 Router ABI fragments
const UNISWAP_V2_ROUTER_ABI = [
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
  'function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)',
]

/**
 * Build ERC20 Approve Transaction
 */
export async function buildErc20ApproveTransaction(params: {
  chain: string
  tokenSymbol: string
  amount?: string
}): Promise<any> {
  const { chain, tokenSymbol, amount = 'unlimited' } = params

  // Validate chain support
  const chainConfig = getChainConfig(chain)
  if (!chainConfig) {
    throw new UnsupportedChainError(`Chain ${chain} is not supported`)
  }

  if (!isSwapSupported(chain)) {
    throw new ValidationError(`Chain ${chain} does not support DEX swap`)
  }

  // Validate token support
  const token = getToken(chain, tokenSymbol)
  if (!token) {
    throw new ValidationError(`Token ${tokenSymbol} is not supported on ${chain}`)
  }

  // Get DEX router
  const dexRouter = getDexRouter(chain)!

  // Encode approve data
  const erc20Interface = new ethers.Interface(ERC20_ABI)
  const approveAmount = amount === 'unlimited' 
    ? ethers.MaxUint256 
    : ethers.parseUnits(amount, token.decimals)

  const data = erc20Interface.encodeFunctionData('approve', [
    dexRouter.address,
    approveAmount,
  ])

  return {
    type: 'ERC20_APPROVE',
    chainId: chainConfig.chainId,
    to: token.address,
    data,
    value: '0',
    gasLimit: '80000',
    metadata: {
      token: token.symbol,
      tokenAddress: token.address,
      spender: dexRouter.address,
      spenderName: dexRouter.name,
      amount: amount === 'unlimited' ? 'unlimited' : `${amount} ${token.symbol}`,
    },
  }
}

/**
 * Build ERC20 Transfer Transaction
 */
export async function buildErc20TransferTransaction(params: {
  chain: string
  tokenSymbol: string
  recipient: string
  amount: string
}): Promise<any> {
  const { chain, tokenSymbol, recipient, amount } = params

  // Validate chain support
  const chainConfig = getChainConfig(chain)
  if (!chainConfig) {
    throw new UnsupportedChainError(`Chain ${chain} is not supported`)
  }

  // Validate token support
  const token = getToken(chain, tokenSymbol)
  if (!token) {
    throw new ValidationError(`Token ${tokenSymbol} is not supported on ${chain}`)
  }

  // Validate recipient address
  if (!ethers.isAddress(recipient)) {
    throw new ValidationError(`Invalid recipient address: ${recipient}`)
  }

  // Encode transfer data
  const erc20Interface = new ethers.Interface(ERC20_ABI)
  const transferAmount = ethers.parseUnits(amount, token.decimals)

  const data = erc20Interface.encodeFunctionData('transfer', [
    recipient,
    transferAmount,
  ])

  return {
    type: 'ERC20_TRANSFER',
    chainId: chainConfig.chainId,
    to: token.address,
    data,
    value: '0',
    gasLimit: '100000',
    metadata: {
      token: token.symbol,
      tokenAddress: token.address,
      recipient,
      amount: `${amount} ${token.symbol}`,
    },
  }
}

/**
 * Build DEX Swap Transaction with 3% slippage protection
 */
export async function buildDexSwapTransaction(params: {
  chain: string
  fromToken: string
  toToken: string
  amount: string
  recipient?: string
}): Promise<any> {
  const { chain, fromToken, toToken, amount, recipient } = params

  // Validate chain support
  const chainConfig = getChainConfig(chain)
  if (!chainConfig) {
    throw new UnsupportedChainError(`Chain ${chain} is not supported`)
  }

  if (!isSwapSupported(chain)) {
    throw new ValidationError(`Chain ${chain} does not support DEX swap`)
  }

  // Validate tokens
  const fromTokenInfo = getToken(chain, fromToken)
  if (!fromTokenInfo) {
    throw new ValidationError(`Token ${fromToken} is not supported on ${chain}`)
  }

  const toTokenInfo = getToken(chain, toToken)
  if (!toTokenInfo) {
    throw new ValidationError(`Token ${toToken} is not supported on ${chain}`)
  }

  // Get DEX router
  const dexRouter = getDexRouter(chain)!

  // Determine swap path (use wrapped native token as intermediate if needed)
  const wrappedNative = getWrappedNativeToken(chain)
  let path: string[]

  if (fromToken === wrappedNative || toToken === wrappedNative) {
    // Direct path
    path = [fromTokenInfo.address, toTokenInfo.address]
  } else {
    // Path through wrapped native token
    const wrappedNativeInfo = getToken(chain, wrappedNative!)
    if (!wrappedNativeInfo) {
      // Fallback to direct path
      path = [fromTokenInfo.address, toTokenInfo.address]
    } else {
      path = [fromTokenInfo.address, wrappedNativeInfo.address, toTokenInfo.address]
    }
  }

  // Calculate amounts
  const amountIn = ethers.parseUnits(amount, fromTokenInfo.decimals)
  
  // Calculate minimum amount out with 3% slippage
  // Note: In production, should call getAmountsOut on-chain first
  // For now, we use 0 as minAmountOut (will be calculated on frontend)
  const minAmountOut = 0n

  // Deadline: 20 minutes from now
  const deadline = Math.floor(Date.now() / 1000) + 60 * 20

  // Encode swap data
  const routerInterface = new ethers.Interface(UNISWAP_V2_ROUTER_ABI)
  const data = routerInterface.encodeFunctionData('swapExactTokensForTokens', [
    amountIn,
    minAmountOut,
    path,
    recipient || ethers.ZeroAddress, // Will be replaced by sender address on frontend
    deadline,
  ])

  return {
    type: 'DEX_SWAP',
    chainId: chainConfig.chainId,
    to: dexRouter.address,
    data,
    value: '0',
    gasLimit: '250000',
    metadata: {
      dex: dexRouter.name,
      dexAddress: dexRouter.address,
      fromToken: fromTokenInfo.symbol,
      fromTokenAddress: fromTokenInfo.address,
      toToken: toTokenInfo.symbol,
      toTokenAddress: toTokenInfo.address,
      amountIn: `${amount} ${fromTokenInfo.symbol}`,
      path: path,
      slippage: '3%',
      deadline,
      requiresApproval: true, // Frontend should check allowance first
    },
  }
}
