/**
 * ZRC20 Allowance Checker
 * Query ZRC20 token allowance and gas fee requirements
 */

import { ethers } from 'ethers'
import { CHAIN_CONFIGS } from '../config/chains'
import { MCPError, ErrorCode } from '../types/errors'
import { getTokenPrice } from './price-tools'
import { getZetaChainRpcUrl } from '../config/rpc'

/**
 * Get ZetaChain RPC provider
 */
function getZetaChainProvider(chainId: number): ethers.JsonRpcProvider {
  const rpcUrl = getZetaChainRpcUrl(chainId)
  return new ethers.JsonRpcProvider(rpcUrl)
}

/**
 * ZRC20 Allowance Check Result
 */
export interface AllowanceCheckResult {
  currentAllowance: string // In Wei
  currentAllowanceFormatted: string // In Ether
  gasTokenAddress: string
  estimatedGasFee: string // In Wei
  estimatedGasFeeFormatted: string // In Ether
  requiredAmount: string // In Wei (amount to withdraw)
  requiredAmountFormatted: string // In Ether
  totalRequired: string // In Wei (requiredAmount + gasFee)
  totalRequiredFormatted: string // In Ether
  needsApproval: boolean
  allowanceValueUSD?: number
  gasFeeValueUSD?: number
  thresholdUSD: number
}

/**
 * Check ZRC20 token allowance for gas fee payment
 * 
 * @param zrc20TokenAddress - ZRC20 token contract address
 * @param userAddress - User wallet address
 * @param requiredAmount - Amount user wants to withdraw (in ether units)
 * @returns Allowance check result with approval recommendation
 */
export async function checkZRC20Allowance(
  zrc20TokenAddress: string,
  userAddress: string,
  requiredAmount: string
): Promise<AllowanceCheckResult> {
  console.log('🔍 Checking ZRC20 allowance...')
  console.log(`  Token: ${zrc20TokenAddress}`)
  console.log(`  User: ${userAddress}`)
  console.log(`  Required: ${requiredAmount}`)

  // Validate addresses
  if (!ethers.isAddress(zrc20TokenAddress)) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid ZRC20 address: ${zrc20TokenAddress}`)
  }
  if (!ethers.isAddress(userAddress)) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid user address: ${userAddress}`)
  }

  // Get ZetaChain config - try mainnet first, fallback to testnet
  const zetaChainConfig = CHAIN_CONFIGS['zetachain'] || CHAIN_CONFIGS['zetachain-testnet']
  if (!zetaChainConfig) {
    throw new MCPError(ErrorCode.TX_INVALID_CHAIN, 'ZetaChain configuration not found')
  }

  // Create provider
  const provider = getZetaChainProvider(zetaChainConfig.chainId)

  // ZRC20 ABI
  const zrc20Interface = new ethers.Interface([
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function withdrawGasFee() external view returns (address, uint256)',
    'function symbol() external view returns (string)',
    'function decimals() external view returns (uint8)'
  ])

  const zrc20Contract = new ethers.Contract(zrc20TokenAddress, zrc20Interface, provider)

  try {
    // 1. Query gas token and gas fee
    console.log('📊 Step 1: Querying gas fee...')
    const [gasTokenAddress, gasFeeWei] = await zrc20Contract.withdrawGasFee()
    console.log(`  Gas Token: ${gasTokenAddress}`)
    console.log(`  Gas Fee: ${ethers.formatEther(gasFeeWei)} tokens`)

    // 2. Query current allowance
    console.log('📊 Step 2: Querying allowance...')
    const currentAllowanceWei = await zrc20Contract.allowance(userAddress, zrc20TokenAddress)
    console.log(`  Current Allowance: ${ethers.formatEther(currentAllowanceWei)} tokens`)

    // 3. Calculate required amounts
    const requiredAmountWei = ethers.parseEther(requiredAmount)
    const totalRequiredWei = requiredAmountWei + gasFeeWei

    // 4. Get token symbol for price query
    let tokenSymbol = 'UNKNOWN'
    let allowanceValueUSD: number | undefined
    let gasFeeValueUSD: number | undefined
    
    try {
      tokenSymbol = await zrc20Contract.symbol()
      console.log(`  Token Symbol: ${tokenSymbol}`)
      
      // Query token price
      const priceResult = await getTokenPrice({ token: tokenSymbol.replace('.', '_') })
      const tokenPrice = priceResult.price
      
      if (tokenPrice && tokenPrice > 0) {
        allowanceValueUSD = parseFloat(ethers.formatEther(currentAllowanceWei)) * tokenPrice
        gasFeeValueUSD = parseFloat(ethers.formatEther(gasFeeWei)) * tokenPrice
        console.log(`  Allowance Value: $${allowanceValueUSD.toFixed(4)} USD`)
        console.log(`  Gas Fee Value: $${gasFeeValueUSD.toFixed(4)} USD`)
      }
    } catch (error) {
      console.warn('⚠️ Could not query token price, using Wei comparison only')
    }

    // 5. Determine if approval is needed
    const thresholdUSD = parseFloat(process.env.MIN_ALLOWANCE_THRESHOLD_USD || '0.5')
    
    let needsApproval = false
    
    if (currentAllowanceWei < totalRequiredWei) {
      // Insufficient allowance for this transaction
      needsApproval = true
      console.log('❌ Allowance insufficient for this transaction')
    } else if (allowanceValueUSD !== undefined && allowanceValueUSD < thresholdUSD) {
      // Allowance exists but below threshold
      needsApproval = true
      console.log(`❌ Allowance value ($${allowanceValueUSD.toFixed(4)}) below threshold ($${thresholdUSD})`)
    } else if (allowanceValueUSD === undefined && currentAllowanceWei === 0n) {
      // No price available but allowance is zero
      needsApproval = true
      console.log('❌ Allowance is zero')
    } else {
      console.log('✅ Allowance is sufficient, no approval needed')
    }

    const result: AllowanceCheckResult = {
      currentAllowance: currentAllowanceWei.toString(),
      currentAllowanceFormatted: ethers.formatEther(currentAllowanceWei),
      gasTokenAddress,
      estimatedGasFee: gasFeeWei.toString(),
      estimatedGasFeeFormatted: ethers.formatEther(gasFeeWei),
      requiredAmount: requiredAmountWei.toString(),
      requiredAmountFormatted: ethers.formatEther(requiredAmountWei),
      totalRequired: totalRequiredWei.toString(),
      totalRequiredFormatted: ethers.formatEther(totalRequiredWei),
      needsApproval,
      allowanceValueUSD,
      gasFeeValueUSD,
      thresholdUSD
    }

    console.log('✅ Allowance check complete:', {
      needsApproval,
      reason: needsApproval 
        ? `Current: ${result.currentAllowanceFormatted}, Required: ${result.totalRequiredFormatted}`
        : 'Sufficient allowance'
    })

    return result

  } catch (error: any) {
    console.error('❌ Failed to check allowance:', error)
    throw new MCPError(
      ErrorCode.TX_BUILD_FAILED,
      `Failed to check allowance: ${error.message}`
    )
  }
}
