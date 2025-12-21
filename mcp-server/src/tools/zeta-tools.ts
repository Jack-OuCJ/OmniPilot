/**
 * MCP Server - ZetaChain Cross-Chain Tools (Refactored)
 * 
 * This module implements three distinct cross-chain scenarios:
 * 
 * 1. Deposit to ZetaChain (Other Chain → ZetaChain)
 *    - Deposits native tokens from any connected chain to ZetaChain
 *    - User receives ZRC-20 tokens on ZetaChain
 *    - Supports both EVM and Solana chains
 * 
 * 2. Withdraw from ZetaChain (ZetaChain → Other Chain)
 *    - Withdraws ZRC-20 tokens from ZetaChain to any connected chain
 *    - User receives native tokens on the target chain
 *    - Supports both EVM and Solana chains
 * 
 * 3. Cross-Chain via ZetaChain (Other Chain → Other Chain)
 *    - Transfers tokens between two non-ZetaChain chains
 *    - Uses ZetaChain as a bridge/intermediary
 *    - Requires Universal App contract deployment
 *    - Supports EVM ↔ EVM, EVM ↔ Solana, Solana ↔ Solana
 * 
 * Architecture:
 * - All chains connect to ZetaChain via Gateway contracts
 * - EVM chains use Ethereum-based Gateway contracts
 * - Solana uses a Solana program as Gateway
 * - Gateway addresses are configured in zetachain-gateways.ts
 */

import { ethers } from 'ethers'
import { PublicKey, SystemProgram, Transaction, TransactionInstruction } from '@solana/web3.js'
import { ToolParams } from '../types'
import { ErrorCode, MCPError } from '../types/errors'
import { CHAIN_CONFIGS, GATEWAY_ABI } from '../config/chains'
import { getGatewayByChainId } from '../config/zetachain-gateways'
import { queryZRC20Address, getNativeZRC20, getZRC20BySymbol } from '../config/zrc20-addresses'

/**
 * EVM Transaction Data
 */
export interface EvmTransactionData {
  to: string
  data: string
  value: string
  chainId: number
  gasLimit: string
}

/**
 * Solana Transaction Data
 */
export interface SolanaTransactionData {
  instructions: TransactionInstruction[]
  chainId: number
  meta?: {
    [key: string]: string
  }
}

/**
 * Unified Transaction Data
 */
export type TransactionData = EvmTransactionData | SolanaTransactionData

/**
 * Chain Type Enum
 */
enum ChainType {
  EVM = 'evm',
  SOLANA = 'solana',
  UNKNOWN = 'unknown'
}

/**
 * Safe parseEther with decimal limit
 * Limits the number of decimal places to avoid "too many decimals" error
 */
function safeParseEther(amount: string): bigint {
  // Limit to 18 decimal places (Ether standard)
  const parts = amount.split('.')
  if (parts.length === 2 && parts[1].length > 18) {
    // Truncate to 18 decimals
    parts[1] = parts[1].substring(0, 18)
    amount = parts.join('.')
    console.log(`⚠️ Amount truncated to 18 decimals: ${amount}`)
  }
  return ethers.parseEther(amount)
}

/**
 * Determine if a chain ID belongs to testnet or mainnet
 */
function isTestnetChain(chainId: number): boolean {
  const testnetChainIds = [
    11155111, // Sepolia
    97,       // BSC Testnet
    80002,    // Amoy (Polygon Testnet)
    84532,    // Base Sepolia
    421614,   // Arbitrum Sepolia
    43113,    // Avalanche Testnet
    7001,     // ZetaChain Testnet
    901,      // Solana Devnet
    103,      // Sui Testnet
    1001,     // Kaia Testnet
    2015141,  // TON Testnet
  ]
  
  return testnetChainIds.includes(chainId)
}

/**
 * Determine chain type from chain ID or chain name
 */
function getChainType(chainId: number, chainName?: string): ChainType {
  // Solana chain IDs (900 = mainnet, 901 = devnet)
  if (chainId === 900 || chainId === 901) {
    return ChainType.SOLANA
  }
  
  // Also check by chain name for Solana
  if (chainName && (chainName.toLowerCase().includes('solana') || chainName === 'Solana Mainnet' || chainName === 'Solana Devnet')) {
    return ChainType.SOLANA
  }
  
  // EVM chain IDs (most common chains)
  if (
    chainId === 1 || chainId === 11155111 || // Ethereum
    chainId === 56 || chainId === 97 || // BSC
    chainId === 137 || chainId === 80002 || // Polygon
    chainId === 42161 || chainId === 421614 || // Arbitrum
    chainId === 10 || chainId === 11155420 || // Optimism
    chainId === 43114 || chainId === 43113 || // Avalanche
    chainId === 8453 || chainId === 84532 || // Base
    chainId === 7000 || chainId === 7001 // ZetaChain
  ) {
    return ChainType.EVM
  }
  
  // If chainId is 0, it might be Solana (legacy)
  if (chainId === 0 && chainName && chainName.toLowerCase().includes('solana')) {
    return ChainType.SOLANA
  }
  
  return ChainType.UNKNOWN
}

/**
 * Validate chain configuration
 */
function validateChainConfig(chainKey: string): { chainConfig: any, chainType: ChainType } {
  const chainConfig = CHAIN_CONFIGS[chainKey]
  
  if (!chainConfig) {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      `Chain "${chainKey}" is not configured. Available: ${Object.keys(CHAIN_CONFIGS).join(', ')}`
    )
  }
  
  // Pass chain name to getChainType for better identification
  const chainType = getChainType(chainConfig.chainId, chainConfig.chainName)
  
  if (chainType === ChainType.UNKNOWN) {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      `Unknown chain type for chain "${chainKey}" (Chain ID: ${chainConfig.chainId}, Name: ${chainConfig.chainName}). Only EVM and Solana chains are supported.`
    )
  }
  
  return { chainConfig, chainType }
}

/**
 * Get Gateway address for a chain
 */
function getGatewayAddress(chainId: number, chainName: string): string {
  const isTestnet = isTestnetChain(chainId)
  const gatewayAddress = getGatewayByChainId(chainId, isTestnet)
  
  if (!gatewayAddress) {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      `No ZetaChain Gateway found for ${chainName} (Chain ID: ${chainId})`
    )
  }
  
  return gatewayAddress
}

// ============================================================================
// SCENARIO 1: Deposit to ZetaChain (Other Chain → ZetaChain)
// ============================================================================

/**
 * Build deposit transaction from EVM chain to ZetaChain
 * User sends native tokens on source EVM chain, receives ZRC-20 tokens on ZetaChain
 */
async function buildEvmDepositToZetaChain(
  sourceChainConfig: any,
  amount: string,
  recipient: string
): Promise<EvmTransactionData> {
  console.log('🔨 Building EVM → ZetaChain deposit transaction')
  
  const amountWei = safeParseEther(amount)
  const gatewayAddress = getGatewayAddress(sourceChainConfig.chainId, sourceChainConfig.chainName)
  
  // Build Gateway deposit call
  const gatewayInterface = new ethers.Interface(GATEWAY_ABI)
  
  // Construct RevertOptions
  const revertOptions = [
    ethers.ZeroAddress,  // revertAddress: Will be replaced by frontend with actual sender
    false,               // callOnRevert: No contract call on revert
    ethers.ZeroAddress,  // abortAddress: Zero address
    '0x',                // revertMessage: Empty message
    0n                   // onRevertGasLimit: No gas needed for simple revert
  ]
  
  // Encode deposit function call with full signature to avoid ambiguity
  // Using the native token deposit function (not ERC-20)
  const calldata = gatewayInterface.encodeFunctionData(
    'deposit(address,tuple(address,bool,address,bytes,uint256))',
    [recipient, revertOptions]
  )
  
  const transactionData: EvmTransactionData = {
    to: gatewayAddress,
    data: calldata,
    value: amountWei.toString(),
    chainId: sourceChainConfig.chainId,
    gasLimit: '200000',
  }
  
  console.log('✅ EVM deposit transaction built:', {
    from: sourceChainConfig.chainName,
    to: 'ZetaChain',
    amount,
    recipient,
    gateway: gatewayAddress,
  })
  
  return transactionData
}

/**
 * Build deposit transaction from Solana to ZetaChain
 * User sends SOL on Solana, receives ZRC-20 tokens on ZetaChain
 * 
 * Based on official docs: https://www.zetachain.com/docs/developers/chains/solana
 * 
 * Gateway Function Signature:
 * pub fn deposit(
 *   ctx: Context<Deposit>,
 *   amount: u64,
 *   receiver: [u8; 20],
 *   revert_options: Option<RevertOptions>
 * ) -> Result<()>
 */
async function buildSolanaDepositToZetaChain(
  sourceChainConfig: any,
  amount: string,
  recipient: string
): Promise<SolanaTransactionData> {
  console.log('🔨 Building Solana → ZetaChain deposit transaction')
  
  // ZetaChain Gateway Program ID on Solana (Mainnet & Devnet)
  const GATEWAY_PROGRAM_ID = 'ZETAjseVjuFsxdRxo6MmTCvqFwb3ZHUx56Co3vCmGis'
  const gatewayPubkey = new PublicKey(GATEWAY_PROGRAM_ID)
  
  // Convert SOL amount to lamports (1 SOL = 1,000,000,000 lamports)
  const lamports = Math.floor(parseFloat(amount) * 1e9)
  
  // Deposit fee: 0.002 SOL (2,000,000 lamports) - charged by Gateway
  const depositFee = 2_000_000
  const totalLamports = lamports + depositFee
  
  // Validate EVM address format (recipient on ZetaChain)
  const recipientBytes = Buffer.from(recipient.replace('0x', ''), 'hex')
  if (recipientBytes.length !== 20) {
    throw new MCPError(
      ErrorCode.TX_INVALID_ADDRESS,
      `Invalid ZetaChain EVM address: ${recipient} (must be 20 bytes)`
    )
  }
  
  /**
   * Construct instruction data for Gateway deposit
   * 
   * According to Anchor convention:
   * - Instruction discriminator (8 bytes): SHA256("global:deposit")[0..8]
   * - Arguments serialized in order:
   *   1. amount: u64 (8 bytes, little-endian)
   *   2. receiver: [u8; 20] (20 bytes)
   *   3. revert_options: Option<RevertOptions> (optional)
   * 
   * For now, we omit revert_options (uses default: tokens return to sender on failure)
   */
  
  // Calculate instruction discriminator for "deposit"
  // Standard Anchor discriminator = first 8 bytes of SHA256("global:deposit")
  // Calculated using: crypto.createHash('sha256').update('global:deposit').digest().subarray(0, 8)
  const depositDiscriminator = Buffer.from([
    0xf2, 0x23, 0xc6, 0x89, // Correct discriminator from SHA256("global:deposit")
    0x52, 0xe1, 0xf2, 0xb6  // First 8 bytes
  ])
  
  // Build instruction data
  const instructionData = Buffer.concat([
    depositDiscriminator,                            // 8 bytes: instruction discriminator
    Buffer.from(new BigUint64Array([BigInt(lamports)]).buffer), // 8 bytes: amount (u64, little-endian)
    recipientBytes,                                  // 20 bytes: receiver address
    Buffer.from([0])                                 // 1 byte: None for revert_options (Option::None)
  ])
  
  /**
   * Account structure for deposit instruction
   * 
   * Based on official ZetaChain Solana Gateway implementation:
   * 1. signer: The user initiating the deposit (writable, signer)
   * 2. pda: Gateway's Program Derived Address (writable)
   * 3. systemProgram: Solana System Program (read-only)
   * 
   * The Gateway PDA is derived using seed "meta":
   * findProgramAddress([Buffer.from('meta', 'utf-8')], GATEWAY_PROGRAM_ID)
   * Expected PDA: 2f9SLuUNb7TNeM6gzBwT4ZjbL5ZyKzzHg1Ce9yiquEjj
   * 
   * Note: Frontend will populate the signer account dynamically
   */
  
  const depositInstruction = new TransactionInstruction({
    keys: [
      // Account 0: Signer (user wallet, writable, signer)
      // Frontend will populate this with actual signer pubkey
      
      // Account 1: Gateway PDA (writable)
      // Frontend will calculate: findProgramAddress([Buffer.from('meta')], GATEWAY_PROGRAM_ID)
      
      // Account 2: System Program (read-only)
      // Static account, always the same
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false }
    ],
    programId: gatewayPubkey,
    data: instructionData,
  })
  
  const transactionData: SolanaTransactionData = {
    instructions: [depositInstruction],
    chainId: sourceChainConfig.chainId,
    meta: {
      type: 'GATEWAY_DEPOSIT',
      amount: lamports.toString(),
      depositFee: depositFee.toString(),
      totalCost: totalLamports.toString(),
      recipient: recipient,
      gatewayProgram: GATEWAY_PROGRAM_ID,
      pdaSeed: 'meta',  // PDA seed for calculating Gateway PDA
      expectedPda: '2f9SLuUNb7TNeM6gzBwT4ZjbL5ZyKzzHg1Ce9yiquEjj',  // Expected Gateway PDA
      documentation: 'https://www.zetachain.com/docs/developers/chains/solana'
    }
  }
  
  console.log('✅ Solana deposit transaction built')
  console.log('📦 Transaction details:', {
    from: 'Solana',
    to: 'ZetaChain',
    amount: `${amount} SOL (${lamports} lamports)`,
    depositFee: `0.002 SOL (${depositFee} lamports)`,
    totalCost: `${(totalLamports / 1e9).toFixed(4)} SOL`,
    recipient,
    gateway: GATEWAY_PROGRAM_ID,
    pdaSeed: 'meta',
  })
  
  console.log('📚 Documentation: https://www.zetachain.com/docs/developers/chains/solana')
  console.log('🔑 Frontend will calculate Gateway PDA using seed "meta"')
  
  return transactionData
}

/**
 * Build deposit transaction to ZetaChain (Unified Entry Point)
 * Supports both EVM and Solana source chains
 * 
 * @param args - Transfer intent with fromChain, amount, and recipient
 * @returns Transaction data for Gateway deposit
 */
export async function buildDepositToZetaChain(args: ToolParams): Promise<TransactionData> {
  console.log('📥 Building deposit to ZetaChain transaction')
  
  // Validate required fields
  if (!args.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }
  
  if (!args.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
  }
  
  if (!args.fromChain) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing fromChain in intent')
  }
  
  // Validate amount
  const amount = parseFloat(args.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${args.amount}`)
  }
  
  // Get and validate source chain
  const sourceChainKey = args.fromChain.toLowerCase()
  const { chainConfig: sourceChainConfig, chainType } = validateChainConfig(sourceChainKey)
  
  // Validate recipient address based on target chain (ZetaChain is EVM)
  // When depositing to ZetaChain, recipient must be an EVM address
  if (!ethers.isAddress(args.recipient)) {
    throw new MCPError(
      ErrorCode.TX_INVALID_ADDRESS, 
      `❌ Invalid recipient address format.\n\n` +
      `The address "${args.recipient}" appears to be a Solana address, but ZetaChain requires an EVM address (starting with 0x).\n\n` +
      `Please provide your ZetaChain EVM address (e.g., 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb)\n\n` +
      `If you want to transfer to a Solana address, please use a different route or specify a direct Solana-to-Solana transfer.`
    )
  }
  
  // Build transaction based on source chain type
  if (chainType === ChainType.EVM) {
    return buildEvmDepositToZetaChain(sourceChainConfig, args.amount, args.recipient)
  } else if (chainType === ChainType.SOLANA) {
    return buildSolanaDepositToZetaChain(sourceChainConfig, args.amount, args.recipient)
  }
  
  throw new MCPError(ErrorCode.FEATURE_NOT_SUPPORTED, `Unsupported chain type for deposit: ${chainType}`)
}

// ============================================================================
// SCENARIO 2: Withdraw from ZetaChain (ZetaChain → Other Chain)
// ============================================================================

/**
 * Build withdraw transaction from ZetaChain to EVM chain using Gateway
 * User burns ZRC-20 tokens on ZetaChain, receives native tokens on target EVM chain
 * 
 * Gateway.withdraw() internal logic (from contract code):
 * 1. gasZRC20.transferFrom(msg.sender, PROTOCOL_ADDRESS, gasFee) - Transfer gas fee
 * 2. zrc20.transferFrom(msg.sender, address(this), amount) - Transfer withdraw amount
 * 
 * Therefore we need TWO approvals:
 * 1. Approve gasZRC20 to Gateway (for gas fee)
 * 2. Approve zrc20 to Gateway (for withdraw amount)
 * 
 * Returns THREE transactions:
 * 1. Approve gas token
 * 2. Approve withdraw token (or increase approval if same token)
 * 3. Gateway.withdraw()
 */
async function buildWithdrawToEvmChain(
  targetChainConfig: any,
  amount: string,
  recipient: string,
  zrc20TokenAddress: string
): Promise<{ transactions: EvmTransactionData[], requiresMultiStep: true }> {
  console.log('🔨 Building ZetaChain → EVM withdraw via Gateway (2x approve + withdraw)')
  
  // Get ZetaChain configuration
  const zetaChainConfig = CHAIN_CONFIGS['zetachain'] || CHAIN_CONFIGS['zetachain-testnet']
  
  if (!zetaChainConfig) {
    throw new MCPError(ErrorCode.TX_INVALID_CHAIN, 'ZetaChain configuration not found')
  }
  
  // Get Gateway address on ZetaChain
  const gatewayAddress = getGatewayByChainId(zetaChainConfig.chainId)
  if (!gatewayAddress) {
    throw new MCPError(ErrorCode.TX_INVALID_CHAIN, `Gateway not found for ZetaChain ${zetaChainConfig.chainId}`)
  }
  
  // Validate EVM address
  if (!ethers.isAddress(recipient)) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid EVM address: ${recipient}`)
  }
  
  const amountWei = safeParseEther(amount)
  
  // Interfaces
  const zrc20Interface = new ethers.Interface([
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function withdrawGasFeeWithGasLimit(uint256 gasLimit) external view returns (address, uint256)'
  ])
  
  const gatewayInterface = new ethers.Interface([
    'function withdraw(bytes receiver, uint256 amount, address zrc20, (address revertAddress, bool callOnRevert, address abortAddress, bytes revertMessage, uint256 onRevertGasLimit) revertOptions) external'
  ])
  
  // Query gas fee from ZRC20
  console.log('📊 Querying gas fee from ZRC20...')
  const { getZetaChainRpcUrl } = await import('../config/rpc')
  const provider = new ethers.JsonRpcProvider(getZetaChainRpcUrl(zetaChainConfig.chainId))
  const zrc20Contract = new ethers.Contract(zrc20TokenAddress, zrc20Interface, provider)
  
  let gasTokenAddress: string
  let gasFee: bigint
  try {
    const [gasZRC20, gasFeeWei] = await zrc20Contract.withdrawGasFeeWithGasLimit(500000)
    gasTokenAddress = gasZRC20
    gasFee = gasFeeWei
    console.log(`✅ Gas Token: ${gasTokenAddress}`)
    console.log(`✅ Gas Fee: ${ethers.formatEther(gasFee)}`)
  } catch (error) {
    console.warn('⚠️ Could not query gas fee, using default')
    gasTokenAddress = zrc20TokenAddress
    gasFee = ethers.parseEther('0.02')
  }
  
  const transactions: EvmTransactionData[] = []
  
  // Transaction 1: Approve gas token to Gateway
  // Gateway needs to call: gasZRC20.transferFrom(msg.sender, PROTOCOL, gasFee)
  const gasFeeWithBuffer = (gasFee * 15n) / 10n  // 1.5x buffer
  const approveGasCalldata = zrc20Interface.encodeFunctionData('approve', [
    gatewayAddress,
    gasFeeWithBuffer
  ])
  
  transactions.push({
    to: gasTokenAddress,
    data: approveGasCalldata,
    value: '0',
    chainId: zetaChainConfig.chainId,
    gasLimit: '100000',
  })
  
  // Transaction 2: Approve withdraw token to Gateway (if different from gas token)
  // Gateway needs to call: zrc20.transferFrom(msg.sender, address(this), amount)
  if (gasTokenAddress.toLowerCase() !== zrc20TokenAddress.toLowerCase()) {
    const approveWithdrawCalldata = zrc20Interface.encodeFunctionData('approve', [
      gatewayAddress,
      amountWei
    ])
    
    transactions.push({
      to: zrc20TokenAddress,
      data: approveWithdrawCalldata,
      value: '0',
      chainId: zetaChainConfig.chainId,
      gasLimit: '100000',
    })
  } else {
    // Same token: approve total amount (withdraw + gas fee)
    const totalAmount = amountWei + gasFeeWithBuffer
    const approveTotalCalldata = zrc20Interface.encodeFunctionData('approve', [
      gatewayAddress,
      totalAmount
    ])
    
    transactions.push({
      to: zrc20TokenAddress,
      data: approveTotalCalldata,
      value: '0',
      chainId: zetaChainConfig.chainId,
      gasLimit: '100000',
    })
  }
  
  // Transaction 3: Gateway.withdraw()
  // Encode recipient address as bytes
  const recipientBytes = ethers.getBytes(recipient)
  
  // RevertOptions: handle failures gracefully
  const revertOptions = [
    recipient,           // revertAddress: refund to recipient if fails
    false,              // callOnRevert: no callback needed
    ethers.ZeroAddress, // abortAddress: no abort handling
    '0x',               // revertMessage: empty
    0                   // onRevertGasLimit: 0 for no revert callback
  ]
  
  // Encode Gateway.withdraw() call
  const withdrawCalldata = gatewayInterface.encodeFunctionData('withdraw', [
    recipientBytes,
    amountWei,
    zrc20TokenAddress,
    revertOptions
  ])
  
  transactions.push({
    to: gatewayAddress,  // Call Gateway contract
    data: withdrawCalldata,
    value: '0',
    chainId: zetaChainConfig.chainId,
    gasLimit: '500000',  // Higher gas for Gateway operations
  })
  
  console.log('✅ Gateway withdraw transactions built:', {
    from: 'ZetaChain',
    to: targetChainConfig.chainName,
    amount,
    recipient,
    zrc20Token: zrc20TokenAddress,
    gasToken: gasTokenAddress,
    gateway: gatewayAddress,
    steps: gasTokenAddress.toLowerCase() === zrc20TokenAddress.toLowerCase() 
      ? ['approve gas+withdraw amount', 'Gateway.withdraw()']
      : ['approve gas token', 'approve withdraw token', 'Gateway.withdraw()'],
  })
  
  return {
    transactions,
    requiresMultiStep: true
  }
}

/**
 * Build withdraw transaction from ZetaChain to Solana using Gateway
 * User burns ZRC-20 tokens on ZetaChain, receives SOL on Solana
 * 
 * Gateway.withdraw() requires TWO approvals:
 * 1. Approve gasZRC20 to Gateway (for gas fee)
 * 2. Approve zrc20 to Gateway (for withdraw amount)
 * 
 * Returns THREE transactions:
 * 1. Approve gas token
 * 2. Approve withdraw token (or increase if same)
 * 3. Gateway.withdraw()
 */
async function buildWithdrawToSolana(
  targetChainConfig: any,
  amount: string,
  recipient: string,
  zrc20TokenAddress: string
): Promise<{ transactions: EvmTransactionData[], requiresMultiStep: true }> {
  console.log('🔨 Building ZetaChain → Solana withdraw via Gateway (2x approve + withdraw)')
  
  // Get ZetaChain configuration
  const zetaChainConfig = CHAIN_CONFIGS['zetachain'] || CHAIN_CONFIGS['zetachain-testnet']
  
  if (!zetaChainConfig) {
    throw new MCPError(ErrorCode.TX_INVALID_CHAIN, 'ZetaChain configuration not found')
  }
  
  // Get Gateway address on ZetaChain
  const gatewayAddress = getGatewayByChainId(zetaChainConfig.chainId)
  if (!gatewayAddress) {
    throw new MCPError(ErrorCode.TX_INVALID_CHAIN, `Gateway not found for ZetaChain ${zetaChainConfig.chainId}`)
  }
  
  // Validate Solana address
  let solanaPubkey: PublicKey
  try {
    solanaPubkey = new PublicKey(recipient)
  } catch (error) {
    throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid Solana address: ${recipient}`)
  }
  
  const amountWei = safeParseEther(amount)
  
  // Interfaces
  const zrc20Interface = new ethers.Interface([
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function withdrawGasFeeWithGasLimit(uint256 gasLimit) external view returns (address, uint256)'
  ])
  
  const gatewayInterface = new ethers.Interface([
    'function withdraw(bytes receiver, uint256 amount, address zrc20, (address revertAddress, bool callOnRevert, address abortAddress, bytes revertMessage, uint256 onRevertGasLimit) revertOptions) external'
  ])
  
  // Query gas fee from ZRC20
  console.log('📊 Querying gas fee for Solana withdraw...')
  const { getZetaChainRpcUrl } = await import('../config/rpc')
  const provider = new ethers.JsonRpcProvider(getZetaChainRpcUrl(zetaChainConfig.chainId))
  const zrc20Contract = new ethers.Contract(zrc20TokenAddress, zrc20Interface, provider)
  
  let gasTokenAddress: string
  let gasFee: bigint
  try {
    const [gasZRC20, gasFeeWei] = await zrc20Contract.withdrawGasFeeWithGasLimit(500000)
    gasTokenAddress = gasZRC20
    gasFee = gasFeeWei
    console.log(`✅ Gas Token: ${gasTokenAddress}`)
    console.log(`✅ Gas Fee: ${ethers.formatEther(gasFee)}`)
  } catch (error) {
    console.warn('⚠️ Could not query gas fee, using default')
    gasTokenAddress = zrc20TokenAddress
    gasFee = ethers.parseEther('0.02')
  }
  
  const transactions: EvmTransactionData[] = []
  
  // Transaction 1: Approve gas token to Gateway
  const gasFeeWithBuffer = (gasFee * 15n) / 10n
  const approveGasCalldata = zrc20Interface.encodeFunctionData('approve', [
    gatewayAddress,
    gasFeeWithBuffer
  ])
  
  transactions.push({
    to: gasTokenAddress,
    data: approveGasCalldata,
    value: '0',
    chainId: zetaChainConfig.chainId,
    gasLimit: '100000',
  })
  
  // Transaction 2: Approve withdraw token to Gateway
  if (gasTokenAddress.toLowerCase() !== zrc20TokenAddress.toLowerCase()) {
    const approveWithdrawCalldata = zrc20Interface.encodeFunctionData('approve', [
      gatewayAddress,
      amountWei
    ])
    
    transactions.push({
      to: zrc20TokenAddress,
      data: approveWithdrawCalldata,
      value: '0',
      chainId: zetaChainConfig.chainId,
      gasLimit: '100000',
    })
  } else {
    // Same token: approve total
    const totalAmount = amountWei + gasFeeWithBuffer
    const approveTotalCalldata = zrc20Interface.encodeFunctionData('approve', [
      gatewayAddress,
      totalAmount
    ])
    
    transactions.push({
      to: zrc20TokenAddress,
      data: approveTotalCalldata,
      value: '0',
      chainId: zetaChainConfig.chainId,
      gasLimit: '100000',
    })
  }
  
  // Transaction 3: Gateway.withdraw()
  // Encode Solana address as STRING bytes (as per ZetaChain docs)
  // "When withdrawing to non-EVM chains encode the receiver address to bytes as string"
  const recipientBytes = ethers.toUtf8Bytes(recipient)
  
  // RevertOptions: handle failures gracefully
  const revertOptions = [
    ethers.ZeroAddress, // revertAddress: can't revert to Solana address on EVM
    false,              // callOnRevert: no callback
    ethers.ZeroAddress, // abortAddress: no abort handling
    '0x',               // revertMessage: empty
    0                   // onRevertGasLimit: 0
  ]
  
  // Encode Gateway.withdraw() call
  const withdrawCalldata = gatewayInterface.encodeFunctionData('withdraw', [
    recipientBytes,
    amountWei,
    zrc20TokenAddress,
    revertOptions
  ])
  
  transactions.push({
    to: gatewayAddress,  // Call Gateway contract
    data: withdrawCalldata,
    value: '0',
    chainId: zetaChainConfig.chainId,
    gasLimit: '500000',  // Higher gas for Gateway operations
  })
  
  console.log('✅ Gateway Solana withdraw transactions built:', {
    from: 'ZetaChain',
    to: 'Solana',
    amount,
    recipient,
    zrc20Token: zrc20TokenAddress,
    gasToken: gasTokenAddress,
    gateway: gatewayAddress,
    steps: gasTokenAddress.toLowerCase() === zrc20TokenAddress.toLowerCase() 
      ? ['approve gas+withdraw amount', 'Gateway.withdraw()']
      : ['approve gas token', 'approve withdraw token', 'Gateway.withdraw()'],
  })
  
  return {
    transactions,
    requiresMultiStep: true
  }
}

/**
 * Build withdraw transaction from ZetaChain (Unified Entry Point)
 * Supports both EVM and Solana target chains
 * 
 * @param args - Transfer intent with toChain, amount, recipient, and zrc20TokenAddress
 * @returns Transaction data for ZRC-20 withdraw (multi-step format)
 */
export async function buildWithdrawFromZetaChain(args: ToolParams): Promise<any> {
  console.log('📤 Building withdraw from ZetaChain transaction')
  
  // Validate required fields
  if (!args.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }
  
  if (!args.toChain) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing toChain in intent')
  }
  
  // Validate amount
  const amount = parseFloat(args.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${args.amount}`)
  }
  
  // Get and validate target chain
  const targetChainKey = args.toChain.toLowerCase()
  const { chainConfig: targetChainConfig, chainType } = validateChainConfig(targetChainKey)
  
  // Force use mainnet ZRC20 addresses only
  const useTestnet = false
  console.log('🌐 Using mainnet ZRC-20 addresses')
  
  // Auto-resolve ZRC20 token address based on target chain
  // Format: TOKEN.CHAIN (e.g., ETH.ETH, SOL.SOL, BNB.BSC)
  let zrc20TokenAddress = args.targetToken
  
  if (!zrc20TokenAddress || zrc20TokenAddress === ethers.ZeroAddress || zrc20TokenAddress === '0x0000000000000000000000000000000000000000') {
    console.log(`🔍 Auto-resolving ZRC-20 token for ${targetChainKey}...`)
    const nativeToken = getNativeZRC20(targetChainKey, useTestnet)
    if (nativeToken && nativeToken.address) {
      zrc20TokenAddress = nativeToken.address
      console.log(`✅ Resolved to ZRC-20: ${nativeToken.symbol} (${zrc20TokenAddress})`)
    } else {
      throw new MCPError(
        ErrorCode.INTENT_MISSING_PARAMS,
        `Could not resolve ZRC-20 token for chain ${targetChainKey}. Please specify targetToken explicitly.`
      )
    }
  } else if (!ethers.isAddress(zrc20TokenAddress)) {
    // If it's not an address, try to resolve as a symbol
    console.log(`🔍 Resolving ZRC-20 token symbol: ${zrc20TokenAddress} for chain: ${targetChainKey}`)
    const resolvedToken = getZRC20BySymbol(zrc20TokenAddress, targetChainKey, useTestnet)
    if (resolvedToken && resolvedToken.address) {
      zrc20TokenAddress = resolvedToken.address
      console.log(`✅ Resolved ${resolvedToken.symbol} to ZRC-20 address: ${zrc20TokenAddress}`)
    } else {
      throw new MCPError(
        ErrorCode.INTENT_MISSING_PARAMS,
        `Could not resolve token symbol "${zrc20TokenAddress}" for chain ${targetChainKey}.`
      )
    }
  }
  
  // Handle recipient address based on target chain type
  if (chainType === ChainType.EVM) {
    // For EVM chains: if no recipient specified, use sender's address (from parameter)
    let recipientAddress: string
    if (!args.recipient) {
      // No recipient specified, use sender's address from 'from' parameter
      if (!args.from) {
        throw new MCPError(
          ErrorCode.INTENT_MISSING_PARAMS,
          'Either recipient or from parameter is required. Please provide the sender wallet address.'
        )
      }
      try {
        recipientAddress = ethers.getAddress(args.from)
        console.log(`⚠️ No recipient specified, using sender address: ${recipientAddress}`)
      } catch (error) {
        throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid sender address in 'from': ${args.from}`)
      }
    } else {
      // Validate and normalize EVM address
      try {
        recipientAddress = ethers.getAddress(args.recipient)
        console.log(`✅ Using specified recipient: ${recipientAddress}`)
      } catch (error) {
        throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid EVM address: ${args.recipient}`)
      }
    }
    const result = await buildWithdrawToEvmChain(targetChainConfig, args.amount, recipientAddress, zrc20TokenAddress)
    // Return multi-step transaction format
    const response: any = {
      ...result.transactions[0],  // Keep first transaction's chainId for compatibility
      transactions: result.transactions,  // Add transactions array
      requiresMultiStep: true,  // Flag for frontend
      type: 'ZRC20_WITHDRAW'  // Transaction type
    }
    return response
  } else if (chainType === ChainType.SOLANA) {
    // For Solana: use recipient if provided, otherwise use from address
    let recipientAddress: string
    if (!args.recipient) {
      // No recipient specified, use sender's address from 'from' parameter
      if (!args.from) {
        throw new MCPError(
          ErrorCode.INTENT_MISSING_PARAMS,
          'Either recipient or from parameter is required for Solana withdraw. Please provide the sender wallet address.'
        )
      }
      recipientAddress = args.from
      console.log(`⚠️ No recipient specified for Solana withdraw, using sender address: ${recipientAddress}`)
    } else {
      recipientAddress = args.recipient
    }
    // Validate Solana address
    try {
      new PublicKey(recipientAddress)
    } catch (error) {
      throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid Solana address: ${recipientAddress}`)
    }
    const result = await buildWithdrawToSolana(targetChainConfig, args.amount, recipientAddress, zrc20TokenAddress)
    // Return multi-step transaction format
    const response: any = {
      ...result.transactions[0],  // Keep first transaction's chainId for compatibility
      transactions: result.transactions,  // Add transactions array
      requiresMultiStep: true,  // Flag for frontend
      type: 'ZRC20_WITHDRAW'  // Transaction type
    }
    return response
  }
  
  throw new MCPError(ErrorCode.FEATURE_NOT_SUPPORTED, `Unsupported chain type for withdraw: ${chainType}`)
}

// ============================================================================
// SCENARIO 3: Cross-Chain via ZetaChain (Other Chain → Other Chain)
// ============================================================================

/**
 * Build true cross-chain transfer (non-ZetaChain to non-ZetaChain)
 * Uses ZetaChain as intermediary
 * Requires Universal App contract deployment on ZetaChain
 * 
 * Flow:
 * 1. Source chain: Call Gateway.depositAndCall() with Universal App address
 * 2. ZetaChain: Universal App receives deposit, performs swap (if needed), initiates withdraw
 * 3. Target chain: User receives tokens
 * 
 * @param args - Transfer intent with fromChain, toChain, amount, and recipient
 * @returns Transaction data for cross-chain transfer
 */
export async function buildCrossChainViaZeta(args: ToolParams): Promise<TransactionData> {
  console.log('🌉 Building cross-chain transfer via ZetaChain')
  
  // Check if Universal App is deployed
  const UNIVERSAL_APP_ADDRESS = process.env.ZETACHAIN_SWAP_CONTRACT
  
  if (UNIVERSAL_APP_ADDRESS === ethers.ZeroAddress) {
    throw new MCPError(
      ErrorCode.FEATURE_NOT_SUPPORTED,
      'Direct cross-chain transfer requires Universal App deployment on ZetaChain. ' +
      'Please use two-step process: 1) Deposit to ZetaChain, 2) Withdraw to target chain.'
    )
  }
  
  // Validate required fields
  if (!args.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }
  
  if (!args.fromChain) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing fromChain in intent')
  }
  
  if (!args.toChain) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing toChain in intent')
  }
  
  if (!args.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
  }
  
  // Validate amount
  const amount = parseFloat(args.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(ErrorCode.TX_INVALID_AMOUNT, `Invalid amount: ${args.amount}`)
  }
  
  // Get and validate source chain
  const sourceChainKey = args.fromChain.toLowerCase()
  const { chainConfig: sourceChainConfig, chainType: sourceChainType } = validateChainConfig(sourceChainKey)
  
  // Get and validate target chain
  const targetChainKey = args.toChain.toLowerCase()
  const { chainConfig: targetChainConfig, chainType: targetChainType } = validateChainConfig(targetChainKey)
  
  // Force use mainnet ZRC20 addresses only
  const useTestnet = false
  console.log('🌐 Using mainnet ZRC-20 addresses')
  
  // Currently, only EVM → EVM is fully supported
  if (sourceChainType !== ChainType.EVM) {
    throw new MCPError(
      ErrorCode.FEATURE_NOT_SUPPORTED,
      `Cross-chain from ${sourceChainType} chains is not yet fully implemented. Please use EVM chains as source.`
    )
  }
  
  // Get target ZRC-20 token address (required for swaps)
  let targetZRC20 = args.targetToken
  let resolvedToken: any = null
  
  // If targetToken is provided, check if it's a symbol or address
  if (targetZRC20 && targetZRC20 !== ethers.ZeroAddress && targetZRC20 !== '') {
    // Check if it's already a valid address
    if (ethers.isAddress(targetZRC20)) {
      console.log(`✅ Using provided ZRC-20 address: ${targetZRC20}`)
    } else {
      // It might be a symbol, try to resolve it
      console.log(`🔍 Resolving token symbol: ${targetZRC20} for chain: ${targetChainKey}`)
      resolvedToken = getZRC20BySymbol(targetZRC20, targetChainKey, useTestnet)
      
      if (resolvedToken && resolvedToken.address) {
        targetZRC20 = resolvedToken.address
        console.log(`✅ Resolved ${resolvedToken.symbol} to ZRC-20 address: ${targetZRC20}`)
      } else {
        console.log(`⚠️ Could not resolve symbol ${targetZRC20}, will try native token...`)
        targetZRC20 = ''
      }
    }
  }
  
  // If targetToken is not provided or resolution failed, try to use native token from config
  if (!targetZRC20 || targetZRC20 === ethers.ZeroAddress || targetZRC20 === '') {
    console.log(`⚠️ targetToken not provided or invalid, looking up native ZRC-20 address for ${targetChainKey}...`)
    
    // Try to use local configuration
    const nativeToken = getNativeZRC20(targetChainKey, useTestnet)
    console.log('📋 Found native token:', nativeToken)
    
    if (nativeToken && nativeToken.address && nativeToken.address !== '0x') {
      targetZRC20 = nativeToken.address
      resolvedToken = nativeToken
      console.log(`✅ Using native ZRC-20 token: ${nativeToken.symbol} (${targetZRC20})`)
    } else {
      // Chain not supported for cross-chain transfers
      throw new MCPError(
        ErrorCode.FEATURE_NOT_SUPPORTED,
        `Cross-chain transfers to ${targetChainKey} are not currently supported. ` +
        `Supported chains: ethereum, bsc, solana, base, arbitrum, avalanche, bitcoin, polygon, kaia, sui, ton. ` +
        `Please check the chain name and try again.`
      )
    }
  }
  
  console.log('🎯 Final targetZRC20:', targetZRC20, resolvedToken ? `(${resolvedToken.symbol})` : '')
  
  if (!targetZRC20 || targetZRC20 === ethers.ZeroAddress) {
    throw new MCPError(
      ErrorCode.INTENT_MISSING_PARAMS,
      'Missing targetToken (ZRC-20 address). This is required for cross-chain transfers.'
    )
  }
  
  const amountWei = safeParseEther(args.amount)
  const gatewayAddress = getGatewayAddress(sourceChainConfig.chainId, sourceChainConfig.chainName)
  
  // Encode recipient based on target chain type
  let recipientBytes: string
  if (targetChainType === ChainType.EVM) {
    if (!ethers.isAddress(args.recipient)) {
      throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid EVM address: ${args.recipient}`)
    }
    // EVM addresses are 20 bytes, no need to pad for bytes type
    recipientBytes = args.recipient
  } else if (targetChainType === ChainType.SOLANA) {
    try {
      // Validate Solana address format
      new PublicKey(args.recipient)
      // Encode Solana address as STRING bytes (44 bytes base58 string -> UTF-8)
      // Per ZetaChain docs: "encode the receiver address to bytes as string"
      recipientBytes = ethers.hexlify(ethers.toUtf8Bytes(args.recipient))
    } catch (error) {
      throw new MCPError(ErrorCode.TX_INVALID_ADDRESS, `Invalid Solana address: ${args.recipient}`)
    }
  } else {
    throw new MCPError(ErrorCode.FEATURE_NOT_SUPPORTED, `Unsupported target chain type: ${targetChainType}`)
  }
  
  // Encode swap parameters for Universal App
  console.log('📦 Encoding swap payload with:')
  console.log('  - targetZRC20:', targetZRC20, '(type:', typeof targetZRC20, ')')
  console.log('  - recipientBytes:', recipientBytes)
  console.log('  - withdraw: true')
  
  const swapPayload = ethers.AbiCoder.defaultAbiCoder().encode(
    ['address', 'bytes', 'bool'],  // Changed from bytes32 to bytes to support Solana addresses
    [
      targetZRC20,        // Target ZRC-20 token on ZetaChain
      recipientBytes,     // Recipient address on target chain (20 bytes for EVM, 44 bytes for Solana)
      true                // Withdraw to target chain
    ]
  )
  
  // Build Gateway depositAndCall transaction
  const gatewayInterface = new ethers.Interface(GATEWAY_ABI)
  
  // RevertOptions
  const revertOptions = [
    ethers.ZeroAddress,  // revertAddress
    false,               // callOnRevert
    ethers.ZeroAddress,  // abortAddress
    '0x',                // revertMessage
    0n                   // onRevertGasLimit
  ]
  
  // Encode depositAndCall with native token
  const calldata = gatewayInterface.encodeFunctionData(
    'depositAndCall(address,bytes,(address,bool,address,bytes,uint256))',
    [
      UNIVERSAL_APP_ADDRESS,  // Receiver: Universal App contract on ZetaChain
      swapPayload,            // Payload: Encoded swap parameters
      revertOptions           // Revert handling
    ]
  )
  
  // Build transaction data
  const transactionData: EvmTransactionData = {
    to: gatewayAddress,
    data: calldata,
    value: amountWei.toString(),
    chainId: sourceChainConfig.chainId,
    gasLimit: '300000',
  }
  
  console.log('✅ Cross-chain transfer transaction built:', {
    from: sourceChainConfig.chainName,
    to: targetChainConfig.chainName,
    amount: args.amount,
    recipient: args.recipient,
    universalApp: UNIVERSAL_APP_ADDRESS,
  })
  
  return transactionData
}

// ============================================================================
// Smart Router - Auto-detects the correct scenario
// ============================================================================

/**
 * Build smart cross-chain transfer transaction
 * Automatically determines the best cross-chain method based on intent
 * 
 * Scenarios:
 * 1. Deposit to ZetaChain: fromChain → zetachain
 * 2. Withdraw from ZetaChain: zetachain → toChain (returns multi-step)
 * 3. True cross-chain: fromChain → toChain (via ZetaChain)
 * 
 * @param args - Transfer intent with fromChain, toChain, amount, and recipient
 * @returns Transaction data (can be single transaction or multi-step for withdrawals)
 */
export async function buildSmartCrossChainTransfer(args: ToolParams): Promise<any> {
  console.log('🧠 Smart routing cross-chain transfer...')
  
  const fromChain = args.fromChain?.toLowerCase()
  const toChain = args.toChain?.toLowerCase()
  
  // Smart default: If only toChain is provided, assume user is on ZetaChain
  // This handles cases like "将ETH转到Ethereum" where fromChain is implicit
  let effectiveFromChain = fromChain
  let effectiveToChain = toChain
  
  if (!effectiveFromChain && effectiveToChain) {
    // User only specified destination, assume they're on ZetaChain
    console.log('💡 No fromChain specified, assuming user is on ZetaChain')
    effectiveFromChain = 'zetachain'  // Default to mainnet, will auto-detect testnet later
  }
  
  if (!effectiveFromChain && !effectiveToChain) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Must specify at least fromChain or toChain')
  }
  
  const isFromZetaChain = effectiveFromChain === 'zetachain' || effectiveFromChain === 'zetachain-testnet'
  const isToZetaChain = effectiveToChain === 'zetachain' || effectiveToChain === 'zetachain-testnet'
  
  // Scenario 1: Deposit to ZetaChain
  if (isToZetaChain && !isFromZetaChain) {
    console.log('📥 Route: Deposit to ZetaChain')
    return buildDepositToZetaChain({ ...args, fromChain: effectiveFromChain as any })
  }
  
  // Scenario 2: Withdraw from ZetaChain
  if (isFromZetaChain && !isToZetaChain) {
    console.log('📤 Route: Withdraw from ZetaChain')
    return buildWithdrawFromZetaChain({ ...args, fromChain: effectiveFromChain as any, toChain: effectiveToChain as any })
  }
  
  // Scenario 3: True cross-chain transfer (requires Universal App)
  if (!isFromZetaChain && !isToZetaChain && effectiveFromChain && effectiveToChain) {
    console.log('🌉 Route: Cross-chain via ZetaChain')
    return buildCrossChainViaZeta({ ...args, fromChain: effectiveFromChain as any, toChain: effectiveToChain as any })
  }
  
  // Invalid scenario: ZetaChain → ZetaChain
  if (isFromZetaChain && isToZetaChain) {
    throw new MCPError(
      ErrorCode.INTENT_INVALID,
      'Cannot transfer from ZetaChain to ZetaChain. Use native ZETA transfer instead.'
    )
  }
  
  throw new MCPError(ErrorCode.INTENT_INVALID, 'Invalid chain combination for cross-chain transfer')
}

// ============================================================================
// Legacy Functions (For Backward Compatibility)
// ============================================================================

/**
 * Build ZetaChain native ZETA transfer transaction
 * This is for native ZETA transfers on ZetaChain itself, not cross-chain
 */
export async function buildZetaTransfer(args: ToolParams): Promise<EvmTransactionData> {
  console.log('🔨 Building ZetaChain native transfer transaction')
  
  // Validate required fields
  if (!args.amount) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing amount in intent')
  }
  
  if (!args.recipient) {
    throw new MCPError(ErrorCode.INTENT_MISSING_PARAMS, 'Missing recipient address in intent')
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
  
  const chainConfig = CHAIN_CONFIGS['zetachain'] || CHAIN_CONFIGS['zetachain-testnet']
  
  if (!chainConfig) {
    throw new MCPError(ErrorCode.TX_INVALID_CHAIN, 'ZetaChain configuration not found')
  }
  
  const amountWei = safeParseEther(args.amount)
  
  // Build simple transfer transaction
  const transactionData: EvmTransactionData = {
    to: args.recipient,
    data: '0x',
    value: amountWei.toString(),
    chainId: chainConfig.chainId,
    gasLimit: '21000',
  }
  
  console.log('✅ ZetaChain transfer transaction built:', {
    amount: args.amount,
    to: args.recipient,
  })
  
  return transactionData
}
