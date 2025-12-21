/**
 * AAVE Protocol Tools for MCP Server
 * Provides transaction encoding for AAVE v3 operations
 */

import { 
  AAVE_POOL_FUNCTIONS, 
  AAVE_WETH_GATEWAY_FUNCTIONS, 
  getAaveConfigByChainName,
  getTokenAddress,
  getWrappedNativeToken,
  getATokenAddress,
  CHAIN_TOKENS,
  InterestRateMode
} from '../config/aave-config'
import { RPC_URLS } from '../config/rpc'
import { ethers, Interface, parseEther, MaxUint256, ZeroAddress } from 'ethers'

// Standard ERC20 ABI for approval and allowance
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)"
];

/**
 * Get protocol metadata for AAVE
 * Returns available contracts and functions based on protocol name
 */
export async function getProtocolMetadata(args: {
  protocol: string
  chain?: string
}) {
  const { protocol, chain = 'ethereum' } = args

  if (protocol.toLowerCase() !== 'aave') {
    throw new Error(`Unknown protocol: ${protocol}. Only 'aave' is supported.`)
  }

  const config = getAaveConfigByChainName(chain)
  if (!config) {
    throw new Error(`AAVE not supported on chain: ${chain}`)
  }

  return {
    protocol: 'AAVE v3',
    chain: config.chainName,
    chainId: config.chainId,
    description: 'Decentralized lending protocol. For native ETH use WETHGateway; For ERC20 use Pool',
    contracts: {
      Pool: {
        address: config.pool,
        description: 'Main AAVE Pool contract for ERC20 operations',
        functions: AAVE_POOL_FUNCTIONS.map(f => ({
          name: f.name,
          description: f.description,
          args: f.args
        }))
      },
      WETHGateway: {
        address: config.wethGateway,
        description: 'WETH Gateway for native ETH operations',
        functions: AAVE_WETH_GATEWAY_FUNCTIONS.map(f => ({
          name: f.name,
          description: f.description,
          args: f.args
        }))
      }
    },
    supportedTokens: CHAIN_TOKENS[chain.toLowerCase()] || {},
    note: 'For withdrawing deposited assets, use the underlying asset address (e.g., WETH for aWETH)'
  }
}

/**
 * Encode a DeFi transaction based on function name and arguments
 * Used for AAVE operations
 */
export async function encodeDeFiTransaction(args: {
  contractType: 'Pool' | 'WETHGateway'
  functionName: string
  args: any[]
  chain?: string
  value?: string
}) {
  const { contractType, functionName, args: fnArgs, chain = 'ethereum', value = '0' } = args

  const config = getAaveConfigByChainName(chain)
  if (!config) {
    throw new Error(`AAVE not supported on chain: ${chain}`)
  }

  // Select the correct interface based on contract type
  const functions = contractType === 'WETHGateway' 
    ? AAVE_WETH_GATEWAY_FUNCTIONS 
    : AAVE_POOL_FUNCTIONS

  const targetFunction = functions.find(f => f.name === functionName)
  if (!targetFunction) {
    throw new Error(`Function ${functionName} not found in ${contractType}`)
  }

  // Create interface and encode
  const iface = new Interface([targetFunction.signature])
  const calldata = iface.encodeFunctionData(functionName, fnArgs)

  const toAddress = contractType === 'WETHGateway' ? config.wethGateway : config.pool

  const txData = {
    to: toAddress,
    data: calldata,
    value: value,
    chainId: config.chainId,
    gasLimit: '500000', // AAVE operations typically need more gas
    description: `${targetFunction.description} on ${config.chainName}`,
    contractType,
    functionName
  }

  console.log('\n=== AAVE Transaction Data ===')
  console.log(`Chain: ${config.chainName} (chainId: ${config.chainId})`)
  console.log(`Contract: ${contractType} - ${toAddress}`)
  console.log(`Function: ${functionName}`)
  console.log(`Args:`, JSON.stringify(fnArgs, null, 2))
  console.log(`Value: ${value} wei`)
  console.log(`Calldata: ${calldata.substring(0, 66)}...`)
  console.log(`Gas Limit: ${txData.gasLimit}`)
  console.log('=============================\n')

  return txData
}

/**
 * High-level AAVE Supply function
 * Handles both native ETH and ERC20 tokens
 */
export async function buildAaveSupply(args: {
  chain: string
  asset: string  // Token address or 'ETH' for native
  amount: string // Amount in ether units
  onBehalfOf?: string
  referralCode?: number
}) {
  console.log('\n>>> AAVE Supply Operation <<<')
  console.log('Input:', JSON.stringify(args, null, 2))
  
  const { chain, asset, amount, onBehalfOf, referralCode = 0 } = args
  
  const config = getAaveConfigByChainName(chain)
  if (!config) {
    throw new Error(`AAVE not supported on chain: ${chain}`)
  }

  const amountWei = parseEther(amount).toString()
  const recipient = onBehalfOf || ZeroAddress // Will be replaced by user's address in frontend

  const isNativeETH = asset.toUpperCase() === 'ETH'

  if (isNativeETH) {
    // Use WETH Gateway for native ETH
    return encodeDeFiTransaction({
      contractType: 'WETHGateway',
      functionName: 'depositETH',
      args: [config.pool, recipient, referralCode],
      chain,
      value: amountWei
    })
  } else {
    // Use Pool for ERC20
    return encodeDeFiTransaction({
      contractType: 'Pool',
      functionName: 'supply',
      args: [asset, amountWei, recipient, referralCode],
      chain,
      value: '0'
    })
  }
}

/**
 * High-level AAVE Withdraw function
 * Supports multiple input formats:
 * - 'ETH' or 'WETH' -> withdraws native ETH via WETHGateway
 * - Token symbol (e.g., 'USDC') -> resolves address and withdraws via Pool
 * - Token address (0x...) -> withdraws directly via Pool
 * - 'AWETH' or aToken symbols -> automatically converts to underlying asset
 */
export async function buildAaveWithdraw(args: {
  chain: string
  asset: string
  amount: string  // Amount in ether units or 'max'
  to?: string
}) {
  console.log('\n>>> AAVE Withdraw Operation <<<')
  console.log('Input:', JSON.stringify(args, null, 2))
  
  const { chain, asset, amount, to } = args
  
  const config = getAaveConfigByChainName(chain)
  if (!config) {
    throw new Error(`AAVE not supported on chain: ${chain}`)
  }

  // Recipient address is REQUIRED - cannot use zero address
  if (!to || to === ZeroAddress) {
    throw new Error('Recipient address (to) is required for AAVE withdraw. Please provide your wallet address.')
  }
  
  const recipient = to
  const amountWei = amount.toLowerCase() === 'max' 
    ? MaxUint256.toString()
    : parseEther(amount).toString()

  // Handle aToken input (e.g., AWETH -> WETH)
  let resolvedAsset = asset
  if (asset.toUpperCase().startsWith('A')) {
    // Remove 'A' prefix from aToken symbol (AWETH -> WETH)
    resolvedAsset = asset.substring(1)
    console.log(`⚠️  Detected aToken: ${asset} -> Converting to underlying asset: ${resolvedAsset}`)
  }

  const upperAsset = resolvedAsset.toUpperCase()
  console.log(`Asset type: ${upperAsset}`)
  
  // Check if it's native ETH or WETH
  const isNativeETH = upperAsset === 'ETH' || upperAsset === 'WETH'

  if (isNativeETH) {
    // Use WETHGateway for native ETH withdrawal
    
    const aTokenAddress = getATokenAddress(chain, 'WETH');
    let needsApproval = false;
    let finalAmountWei = amountWei;
    let approveAmount = amountWei;

    if (aTokenAddress) {
        try {
            // Get RPC URL for the chain
            // @ts-ignore
            const rpcUrl = RPC_URLS[chain.toLowerCase()]?.mainnet;
            
            if (rpcUrl) {
                const provider = new ethers.JsonRpcProvider(rpcUrl);
                const aTokenContract = new ethers.Contract(aTokenAddress, ERC20_ABI, provider);
                
                // If amount is 'max', fetch actual balance
                if (amount.toLowerCase() === 'max') {
                    console.log(`Fetching aWETH balance for ${recipient}...`);
                    const balance = await aTokenContract.balanceOf(recipient);
                    finalAmountWei = balance.toString();
                    
                    // For interest bearing tokens, balance grows every second.
                    // If we approve exact balance, the next second the balance will be higher than allowance, causing failure.
                    // We add a 10% buffer to the approval amount to cover interest generation during transaction time.
                    const balanceBigInt = BigInt(finalAmountWei);
                    const buffer = balanceBigInt * 10n / 100n; // 10% buffer
                    approveAmount = (balanceBigInt + buffer).toString();
                    
                    console.log(`Balance: ${finalAmountWei} wei`);
                    console.log(`Approve Amount (with 10% buffer): ${approveAmount} wei`);
                }

                // Check allowance
                console.log(`Checking allowance for ${recipient} on WETHGateway...`);
                const allowance = await aTokenContract.allowance(recipient, config.wethGateway);
                console.log(`Current allowance: ${allowance.toString()} wei`);
                console.log(`Required amount: ${finalAmountWei} wei`);

                if (BigInt(allowance) < BigInt(finalAmountWei)) {
                    needsApproval = true;
                    console.log('⚠️ Approval required');
                } else {
                    console.log('✅ Allowance sufficient');
                }
            } else {
                console.warn(`⚠️ No RPC URL found for ${chain}. Cannot check allowance. Assuming approval needed if amount is max.`);
                // Fallback: If we can't check, and it's max, we might assume approval is needed?
                // Or just return withdraw and let it fail?
                // Let's default to returning Withdraw to avoid blocking, but warn user.
                // Actually, if we return Withdraw and it fails, user is confused.
                // If we return Approve and it's not needed, user wastes gas.
                // Let's assume if we can't check, we proceed with Withdraw (optimistic).
            }
        } catch (error) {
            console.error('Error checking allowance:', error);
            // Fallback to optimistic approach
        }
    }

    if (needsApproval && aTokenAddress) {
        const approveInterface = new Interface(ERC20_ABI);
        const approveCalldata = approveInterface.encodeFunctionData("approve", [config.wethGateway, approveAmount]);
        
        const approveTx = {
            to: aTokenAddress,
            data: approveCalldata,
            value: '0',
            chainId: config.chainId,
            gasLimit: '100000',
            description: `Step 1/2: Approve WETHGateway to spend aWETH (Required before withdrawal)`,
            contractType: 'ERC20',
            functionName: 'approve'
        };
        
        console.log('\n=== AAVE Approval Transaction ===')
        console.log(`Contract: aWETH - ${aTokenAddress}`)
        console.log(`Spender: WETHGateway - ${config.wethGateway}`)
        console.log(`Amount: ${approveAmount}`)
        console.log('=================================\n')
        
        const withdrawTx = await encodeDeFiTransaction({
          contractType: 'WETHGateway',
          functionName: 'withdrawETH',
          args: [config.pool, finalAmountWei, recipient],
          chain,
          value: '0'
        })

        return {
            transactions: [approveTx, withdrawTx],
            requiresMultiStep: true,
            note: "Two transactions required: 1. Approve WETHGateway 2. Withdraw ETH"
        };
    }

    // Return Withdraw Transaction
    return encodeDeFiTransaction({
      contractType: 'WETHGateway',
      functionName: 'withdrawETH',
      args: [config.pool, finalAmountWei, recipient],
      chain,
      value: '0'
    })
  } else {
    // For ERC20 tokens
    let assetAddress = resolvedAsset
    
    // If not an address, try to resolve token symbol
    if (!resolvedAsset.startsWith('0x')) {
      console.log(`Resolving token symbol: ${resolvedAsset}`)
      const tokenAddr = getTokenAddress(chain, resolvedAsset)
      if (tokenAddr) {
        assetAddress = tokenAddr
        console.log(`✅ Resolved ${resolvedAsset} to address: ${assetAddress}`)
      } else {
        console.error(`❌ Unknown token symbol: ${resolvedAsset} on chain ${chain}`)
        throw new Error(`Unknown token symbol: ${resolvedAsset} on chain ${chain}`)
      }
    } else {
      console.log(`Using provided token address: ${assetAddress}`)
    }
    
    return encodeDeFiTransaction({
      contractType: 'Pool',
      functionName: 'withdraw',
      args: [assetAddress, amountWei, recipient],
      chain,
      value: '0'
    })
  }
}

/**
 * High-level AAVE Borrow function
 */
export async function buildAaveBorrow(args: {
  chain: string
  asset: string
  amount: string
  interestRateMode: 'stable' | 'variable'
  onBehalfOf?: string
  referralCode?: number
}) {
  console.log('\n>>> AAVE Borrow Operation <<<')
  console.log('Input:', JSON.stringify(args, null, 2))
  
  const { chain, asset, amount, interestRateMode, onBehalfOf, referralCode = 0 } = args
  
  const config = getAaveConfigByChainName(chain)
  if (!config) {
    throw new Error(`AAVE not supported on chain: ${chain}`)
  }

  const amountWei = parseEther(amount).toString()
  const recipient = onBehalfOf || ZeroAddress
  const rateMode = interestRateMode === 'stable' ? InterestRateMode.STABLE : InterestRateMode.VARIABLE

  const isNativeETH = asset.toUpperCase() === 'ETH'

  if (isNativeETH) {
    return encodeDeFiTransaction({
      contractType: 'WETHGateway',
      functionName: 'borrowETH',
      args: [config.pool, amountWei, rateMode, referralCode],
      chain,
      value: '0'
    })
  } else {
    return encodeDeFiTransaction({
      contractType: 'Pool',
      functionName: 'borrow',
      args: [asset, amountWei, rateMode, referralCode, recipient],
      chain,
      value: '0'
    })
  }
}

/**
 * High-level AAVE Repay function
 */
export async function buildAaveRepay(args: {
  chain: string
  asset: string
  amount: string  // Amount in ether units or 'max'
  interestRateMode: 'stable' | 'variable'
  onBehalfOf?: string
}) {
  console.log('\n>>> AAVE Repay Operation <<<')
  console.log('Input:', JSON.stringify(args, null, 2))
  
  const { chain, asset, amount, interestRateMode, onBehalfOf } = args
  
  const config = getAaveConfigByChainName(chain)
  if (!config) {
    throw new Error(`AAVE not supported on chain: ${chain}`)
  }

  const recipient = onBehalfOf || ZeroAddress
  const amountWei = amount.toLowerCase() === 'max'
    ? MaxUint256.toString()
    : parseEther(amount).toString()
  const rateMode = interestRateMode === 'stable' ? InterestRateMode.STABLE : InterestRateMode.VARIABLE

  const isNativeETH = asset.toUpperCase() === 'ETH'

  if (isNativeETH) {
    return encodeDeFiTransaction({
      contractType: 'WETHGateway',
      functionName: 'repayETH',
      args: [config.pool, amountWei, rateMode, recipient],
      chain,
      value: amountWei  // For ETH repayment, value must be sent
    })
  } else {
    return encodeDeFiTransaction({
      contractType: 'Pool',
      functionName: 'repay',
      args: [asset, amountWei, rateMode, recipient],
      chain,
      value: '0'
    })
  }
}
