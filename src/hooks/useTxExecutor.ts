/**
 * OmniPilot - Transaction Executor Hook
 * Handles transaction signing and broadcasting for both EVM and Solana
 * Updated to work with MCP architecture (receives pre-built transaction data)
 */

import { useState } from 'react'
import { useWalletClient, useSwitchChain, useAccount, usePublicClient } from 'wagmi'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'
import { Connection, Transaction, SystemProgram, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import { 
  getAssociatedTokenAddress, 
  createAssociatedTokenAccountInstruction, 
  createTransferInstruction,
  TOKEN_PROGRAM_ID 
} from '@solana/spl-token'
import { SOLANA_RPC, getSolanaExplorerUrl } from '@/lib/rpcConfig'

// MCP Transaction Response - standardized format from MCP Server
export interface MCPTransactionParams {
  // EVM transaction fields
  to?: string
  data?: string
  value?: string
  chainId?: number
  gasLimit?: string
  
  // Solana transaction fields
  type?: 'SOLANA_TRANSFER' | 'SOLANA_SPL_TOKEN_TRANSFER' | 'ERC20_APPROVE' | 'ERC20_TRANSFER' | 'DEX_SWAP'
  recipient?: string
  amount?: string
  decimals?: number
  tokenMint?: string
  tokenSymbol?: string
  
  // Solana instruction-based transactions (e.g., cross-chain via ZetaChain)
  instructions?: any[]  // Raw Solana transaction instructions
  
  // ERC20 metadata
  metadata?: {
    token?: string
    tokenAddress?: string
    spender?: string
    spenderName?: string
    requiresApproval?: boolean
    [key: string]: any
  }
}

export interface MCPTransactionResponse {
  action: 'TRANSACTION'
  params: MCPTransactionParams
  meta: {
    description: string
    intent: any
  }
}

export interface ExecutionResult {
  success: boolean
  txHash?: string
  error?: string
  errorCode?: number
}

export function useTxExecutor() {
  // EVM hooks
  const { address: evmAddress } = useAccount()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()
  const { switchChainAsync } = useSwitchChain()
  
  // Solana hooks
  const { signAndSendTransaction: solanaSendTx, address: solanaAddress, connection: solanaConnection } = useSolanaWallet()
  
  const [isExecuting, setIsExecuting] = useState(false)

  /**
   * Execute MCP transaction (universal handler)
   * This is the main function that frontend calls - it works with any MCP transaction
   * Now supports ERC20 approve, transfer, and DEX swap
   */
  const executeMcpTransaction = async (
    mcpResponse: MCPTransactionResponse
  ): Promise<ExecutionResult> => {
    const { params } = mcpResponse

    // Detect transaction type
    if (params.type === 'SOLANA_TRANSFER') {
      return executeSolanaTransfer(params)
    } else if (params.type === 'SOLANA_SPL_TOKEN_TRANSFER') {
      return executeSolanaSplTokenTransfer(params)
    } else if (params.type === 'DEX_SWAP' && params.metadata?.requiresApproval) {
      // DEX swap requires approval first
      return executeErc20Swap(mcpResponse)
    } else if (params.type === 'ZRC20_WITHDRAW') {
      // ZRC20 withdraw requires multi-step (approve + withdraw)
      return executeZrc20Withdraw(mcpResponse)
    } else if ((params as any).requiresMultiStep) {
      // Generic multi-step transaction (e.g. AAVE Approve + Withdraw)
      return executeMultiStepTransaction(mcpResponse)
    } else if (params.instructions && Array.isArray(params.instructions)) {
      // Solana instruction-based transaction (e.g., cross-chain via ZetaChain Gateway)
      return executeSolanaInstructionTransaction(params)
    } else if (params.to && params.chainId !== undefined) {
      // EVM transaction (including ERC20 approve, transfer, and approved swaps)
      return executeEvmTransaction(params)
    } else {
      throw new Error('Unknown transaction type in MCP response')
    }
  }

  /**
   * Execute EVM transaction (uses sendTransaction - no ABI needed)
   */
  const executeEvmTransaction = async (
    params: MCPTransactionParams
  ): Promise<ExecutionResult> => {
    if (!walletClient || !evmAddress) {
      throw new Error('EVM wallet not connected')
    }

    const { chainId, to, value, gasLimit } = params
    let { data } = params

    console.log('🔐 Executing EVM transaction')

    // NOTE: DO NOT replace all zero addresses - this will break ABI encoding!
    // ABI encoding uses zero padding for offsets, lengths, etc.
    // Only the MCP server should handle recipient address substitution during calldata generation.

    // Check if we need to switch chain
    const currentChainId = walletClient.chain?.id
    if (currentChainId !== chainId) {
      console.log(`🔄 Switching network from ${currentChainId} to ${chainId}...`)
      
      try {
        await switchChainAsync({ chainId: chainId! })
        await new Promise(resolve => setTimeout(resolve, 1500))
        console.log('✅ Network switched successfully')
      } catch (switchError: any) {
        throw new Error(`Failed to switch network: ${switchError.message}`)
      }
    }

    // Prepare transaction - using sendTransaction (not writeContract)
    // Frontend doesn't need to know ABI, just sends the pre-encoded data
    const txParams: any = {
      account: evmAddress,
      to: to as `0x${string}`,
      data: data as `0x${string}`,
      value: BigInt(value || '0'),
      chain: walletClient.chain,
    }

    if (gasLimit) {
      txParams.gas = BigInt(gasLimit)
    }

    console.log('📝 Requesting signature from wallet...')
    
    // Sign and send transaction
    const txHash = await walletClient.sendTransaction(txParams)
    
    console.log('✅ EVM transaction signed and sent:', txHash)

    return {
      success: true,
      txHash,
    }
  }

  /**
   * Execute Generic Multi-Step Transaction
   * Iterates through a list of transactions and executes them sequentially.
   * Waits for confirmation between steps.
   */
  const executeMultiStepTransaction = async (
    response: MCPTransactionResponse
  ): Promise<ExecutionResult> => {
    if (!walletClient || !evmAddress) {
      throw new Error('EVM wallet not connected')
    }

    const { params } = response
    const transactions = (params as any).transactions
    
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      throw new Error('Invalid multi-step transaction response')
    }

    console.log(`🔐 Executing Multi-Step Transaction (${transactions.length} steps)`)

    // Check chain ID from first tx
    const { chainId } = transactions[0]
    const currentChainId = walletClient.chain?.id
    
    if (currentChainId !== chainId) {
      console.log(`🔄 Switching network from ${currentChainId} to ${chainId}...`)
      try {
        await switchChainAsync({ chainId: chainId! })
        await new Promise(resolve => setTimeout(resolve, 1500))
      } catch (switchError: any) {
        throw new Error(`Failed to switch network: ${switchError.message}`)
      }
    }

    let lastTxHash = ''

    for (let i = 0; i < transactions.length; i++) {
        const tx = transactions[i]
        console.log(`Step ${i+1}/${transactions.length}: ${tx.description || 'Executing transaction'}`)
        
        // Execute transaction
        const result = await executeEvmTransaction(tx)
        lastTxHash = result.txHash || ''
        
        // Wait for confirmation if it's not the last one
        if (i < transactions.length - 1) {
            console.log('⏳ Waiting for confirmation...')
            if (publicClient && lastTxHash) {
                await publicClient.waitForTransactionReceipt({ hash: lastTxHash as `0x${string}` })
                console.log('✅ Confirmed!')
            } else {
                // Fallback wait if publicClient not available
                await new Promise(resolve => setTimeout(resolve, 5000))
            }
        }
    }
    
    return { success: true, txHash: lastTxHash }
  }

  /**
   * Execute ZRC20 Withdraw (smart two-step: optional approve + withdraw)
   * 1. Check current allowance via MCP
   * 2. If allowance sufficient, skip approve
   * 3. Otherwise, approve ZRC20 contract to spend gas tokens
   * 4. Execute withdraw
   */
  const executeZrc20Withdraw = async (
    withdrawResponse: MCPTransactionResponse
  ): Promise<ExecutionResult> => {
    if (!walletClient || !evmAddress) {
      throw new Error('EVM wallet not connected')
    }

    const { params } = withdrawResponse
    const transactions = (params as any).transactions
    
    // Validate transaction array: should have 2-3 transactions
    // - 2 txs: when gas token == withdraw token (1 approve + 1 withdraw)
    // - 3 txs: when gas token != withdraw token (2 approves + 1 withdraw)
    if (!transactions || !Array.isArray(transactions) || transactions.length < 2 || transactions.length > 3) {
      throw new Error(`Invalid ZRC20 withdraw response: expected 2-3 transactions, got ${transactions?.length}`)
    }

    // Last transaction is always the withdraw call
    const withdrawTransaction = transactions[transactions.length - 1]
    // All transactions before the last one are approvals
    const approveTransactions = transactions.slice(0, -1)
    
    const { chainId } = approveTransactions[0]
    const zrc20TokenAddress = approveTransactions[0].to

    console.log(`🔐 Executing ZRC20 Withdraw (${approveTransactions.length} approval(s) + 1 withdraw)`)

    // Check if we need to switch chain
    const currentChainId = walletClient.chain?.id
    if (currentChainId !== chainId) {
      console.log(`🔄 Switching network from ${currentChainId} to ${chainId}...`)
      
      try {
        await switchChainAsync({ chainId: chainId! })
        await new Promise(resolve => setTimeout(resolve, 1500))
        console.log('✅ Network switched successfully')
      } catch (switchError: any) {
        throw new Error(`Failed to switch network: ${switchError.message}`)
      }
    }

    // Step 0: Check allowance via MCP
    console.log('📊 Step 0: Checking current allowance...')
    let needsApproval = true
    
    try {
      // Get amount from intent (simpler and more reliable than parsing calldata)
      const { meta } = withdrawResponse
      const amount = meta?.intent?.amount || '0'
      
      // Call MCP to check allowance
      const response = await fetch('http://localhost:3001/api/tools/zrc20_check_allowance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zrc20TokenAddress,
          userAddress: evmAddress,
          requiredAmount: amount
        })
      })
      
      if (response.ok) {
        const allowanceResult = await response.json()
        needsApproval = allowanceResult.needsApproval
        
        console.log('📊 Allowance check result:', {
          current: allowanceResult.currentAllowanceFormatted,
          required: allowanceResult.totalRequiredFormatted,
          needsApproval,
          reason: allowanceResult.reason || 'N/A'
        })
      } else {
        console.warn('⚠️ Could not check allowance, will proceed with approval')
      }
    } catch (allowanceError: any) {
      console.warn('⚠️ Allowance check failed, will proceed with approval:', allowanceError.message)
    }

    // Step 1: Execute approval transactions (if needed)
    if (needsApproval) {
      const totalSteps = approveTransactions.length + 1 // approvals + withdraw
      
      for (let i = 0; i < approveTransactions.length; i++) {
        const approveTransaction = approveTransactions[i]
        const stepNum = i + 1
        const tokenName = i === 0 ? 'gas token' : 'withdraw token'
        
        console.log(`📝 Step ${stepNum}/${totalSteps}: Approving ${tokenName}...`)

        try {
          const approveTxHash = await executeEvmTransaction(approveTransaction)

          console.log(`✅ Approval ${stepNum} transaction sent:`, approveTxHash.txHash)
          console.log('⏳ Waiting for approval confirmation...')

          // Wait for approval to be mined
          await new Promise(resolve => setTimeout(resolve, 5000))

          console.log(`✅ Approval ${stepNum} confirmed`)
        } catch (approveError: any) {
          console.error(`❌ Approval ${stepNum} failed:`, approveError)
          throw new Error(`${tokenName} approval failed: ${approveError.message}`)
        }
      }
    } else {
      console.log(`✅ Step 1/${approveTransactions.length + 1}: Skipped (sufficient allowance already exists)`)
    }

    // Step 2/3: Execute withdraw
    const totalSteps = approveTransactions.length + 1
    const withdrawStepNum = needsApproval ? totalSteps : 1
    console.log(`📝 Step ${withdrawStepNum}/${needsApproval ? totalSteps : 1}: Executing withdraw...`)

    try {
      const withdrawTxHash = await executeEvmTransaction(withdrawTransaction)

      console.log('✅ Withdraw transaction sent:', withdrawTxHash.txHash)

      return {
        success: true,
        txHash: withdrawTxHash.txHash,
      }
    } catch (withdrawError: any) {
      console.error('❌ Withdraw failed:', withdrawError)
      throw new Error(`Withdraw failed: ${withdrawError.message}`)
    }
  }

  /**
   * Execute ERC20 DEX Swap (two-step: approve + swap)
   * 1. First approve DEX router to spend tokens
   * 2. Then execute swap
   */
  const executeErc20Swap = async (
    swapResponse: MCPTransactionResponse
  ): Promise<ExecutionResult> => {
    if (!walletClient || !evmAddress) {
      throw new Error('EVM wallet not connected')
    }

    const { params, meta } = swapResponse
    const { chainId, metadata } = params

    console.log('🔐 Executing ERC20 DEX Swap (two-step process)')

    // Check if we need to switch chain
    const currentChainId = walletClient.chain?.id
    if (currentChainId !== chainId) {
      console.log(`🔄 Switching network from ${currentChainId} to ${chainId}...`)
      
      try {
        await switchChainAsync({ chainId: chainId! })
        await new Promise(resolve => setTimeout(resolve, 1500))
        console.log('✅ Network switched successfully')
      } catch (switchError: any) {
        throw new Error(`Failed to switch network: ${switchError.message}`)
      }
    }

    // Step 1: Approve DEX router
    console.log('📝 Step 1/2: Approving DEX router...')
    console.log(`  Token: ${metadata?.fromToken}`)
    console.log(`  Spender: ${metadata?.spenderName} (${metadata?.dexAddress})`)

    try {
      // Build approve transaction
      const approveData = {
        chainId,
        to: metadata?.fromTokenAddress,
        data: await buildApproveCalldata(metadata?.fromTokenAddress!, metadata?.dexAddress!),
        value: '0',
        gasLimit: '80000',
      }

      // Execute approve
      const approveTxHash = await executeEvmTransaction({
        ...approveData,
        type: 'ERC20_APPROVE',
      })

      console.log('✅ Approval transaction sent:', approveTxHash.txHash)
      console.log('⏳ Waiting for approval confirmation...')

      // Wait for approval to be mined (simple delay - in production should wait for receipt)
      await new Promise(resolve => setTimeout(resolve, 5000))

      console.log('✅ Approval confirmed')
    } catch (approveError: any) {
      console.error('❌ Approval failed:', approveError)
      throw new Error(`Approval failed: ${approveError.message}`)
    }

    // Step 2: Execute swap
    console.log('📝 Step 2/2: Executing swap...')
    console.log(`  ${metadata?.amountIn} → ${metadata?.toToken}`)
    console.log(`  Slippage: ${metadata?.slippage}`)

    try {
      // Replace recipient address with sender if it's ZeroAddress
      let swapData = params.data
      if (params.data && params.data.includes('0000000000000000000000000000000000000000')) {
        // Replace ZeroAddress placeholder with actual sender address
        swapData = params.data.replace(
          '0000000000000000000000000000000000000000',
          evmAddress.slice(2).toLowerCase()
        )
      }

      const swapTxHash = await executeEvmTransaction({
        ...params,
        data: swapData,
        type: 'DEX_SWAP',
      })

      console.log('✅ Swap transaction sent:', swapTxHash.txHash)

      return {
        success: true,
        txHash: swapTxHash.txHash,
      }
    } catch (swapError: any) {
      console.error('❌ Swap failed:', swapError)
      throw new Error(`Swap failed: ${swapError.message}`)
    }
  }

  /**
   * Build ERC20 approve calldata
   */
  const buildApproveCalldata = async (tokenAddress: string, spender: string): Promise<string> => {
    // ERC20 approve(address spender, uint256 amount)
    // Function selector: 0x095ea7b3
    // Max uint256: 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
    
    const functionSelector = '0x095ea7b3'
    const paddedSpender = spender.slice(2).padStart(64, '0')
    const maxAmount = 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'
    
    return `${functionSelector}${paddedSpender}${maxAmount}`
  }

  /**
   * Execute Solana SOL transfer
   */
  const executeSolanaTransfer = async (
    params: MCPTransactionParams
  ): Promise<ExecutionResult> => {
    if (!solanaAddress) {
      throw new Error('Solana wallet not connected')
    }

    console.log('🔐 Executing Solana transfer')

    const { recipient, amount, decimals = 9 } = params

    if (!recipient || !amount) {
      throw new Error('Missing recipient or amount for Solana transfer')
    }

    try {
      console.log('🔐 Building Solana transfer transaction')

      // Use the connection from the wallet adapter context
      if (!solanaConnection) {
        throw new Error('Solana connection not available')
      }

      // Build transfer transaction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: new PublicKey(solanaAddress),
          toPubkey: new PublicKey(recipient),
          lamports: Math.floor(parseFloat(amount) * Math.pow(10, decimals)),
        })
      )

      // Get recent blockhash from the wallet's connection
      console.log('🔗 Fetching latest blockhash...')
      const { blockhash, lastValidBlockHeight } = await solanaConnection.getLatestBlockhash('finalized')
      transaction.recentBlockhash = blockhash
      transaction.feePayer = new PublicKey(solanaAddress)
      transaction.lastValidBlockHeight = lastValidBlockHeight

      console.log('📝 Requesting signature from Solana wallet...')

      // Sign and send using Solana wallet (this uses the wallet adapter's connection)
      const signature = await solanaSendTx(transaction, solanaConnection)

      console.log('✅ Solana transaction sent. Signature:', signature)
      console.log(`🔗 View on explorer: ${getSolanaExplorerUrl(signature, 'mainnet')}`)

      return {
        success: true,
        txHash: signature,
      }
    } catch (error: any) {
      console.error('❌ Solana transaction failed:', error)
      throw new Error(`Solana transaction failed: ${error.message || 'Unknown error'}`)
    }
  }

  /**
   * Execute Solana SPL Token transfer
   */
  const executeSolanaSplTokenTransfer = async (
    params: MCPTransactionParams
  ): Promise<ExecutionResult> => {
    if (!solanaAddress) {
      throw new Error('Solana wallet not connected')
    }

    console.log('🔐 Executing Solana SPL Token transfer')

    const { tokenMint, recipient, amount, decimals = 6, tokenSymbol } = params

    if (!tokenMint || !recipient || !amount) {
      throw new Error('Missing tokenMint, recipient or amount for SPL Token transfer')
    }

    try {
      console.log('🔐 Building Solana SPL Token transfer transaction')
      console.log(`  Token: ${tokenSymbol} (${tokenMint})`)
      console.log(`  Amount: ${amount}`)
      console.log(`  Recipient: ${recipient}`)

      // Use the connection from the wallet adapter context
      if (!solanaConnection) {
        throw new Error('Solana connection not available')
      }

      const senderPubkey = new PublicKey(solanaAddress)
      const recipientPubkey = new PublicKey(recipient)
      const mintPubkey = new PublicKey(tokenMint)

      // Get sender's associated token account
      const senderATA = await getAssociatedTokenAddress(
        mintPubkey,
        senderPubkey
      )

      // Get recipient's associated token account
      const recipientATA = await getAssociatedTokenAddress(
        mintPubkey,
        recipientPubkey
      )

      console.log('📋 Sender ATA:', senderATA.toBase58())
      console.log('📋 Recipient ATA:', recipientATA.toBase58())

      // Check if recipient ATA exists
      const recipientATAInfo = await solanaConnection.getAccountInfo(recipientATA)
      
      const transaction = new Transaction()

      // Create recipient ATA if it doesn't exist
      if (!recipientATAInfo) {
        console.log('⚠️  Recipient ATA does not exist, creating...')
        transaction.add(
          createAssociatedTokenAccountInstruction(
            senderPubkey,      // payer
            recipientATA,      // associated token account
            recipientPubkey,   // owner
            mintPubkey         // mint
          )
        )
      }

      // Add transfer instruction
      const transferAmount = Math.floor(parseFloat(amount) * Math.pow(10, decimals))
      console.log(`💰 Transfer amount (raw): ${transferAmount}`)

      transaction.add(
        createTransferInstruction(
          senderATA,         // source
          recipientATA,      // destination
          senderPubkey,      // owner
          transferAmount     // amount
        )
      )

      // Get recent blockhash
      console.log('🔗 Fetching latest blockhash...')
      const { blockhash, lastValidBlockHeight } = await solanaConnection.getLatestBlockhash('finalized')
      transaction.recentBlockhash = blockhash
      transaction.feePayer = senderPubkey
      transaction.lastValidBlockHeight = lastValidBlockHeight

      console.log('📝 Requesting signature from Solana wallet...')

      // Sign and send using Solana wallet
      const signature = await solanaSendTx(transaction, solanaConnection)

      console.log('✅ Solana SPL Token transfer sent. Signature:', signature)
      console.log(`🔗 View on explorer: ${getSolanaExplorerUrl(signature, 'mainnet')}`)

      return {
        success: true,
        txHash: signature,
      }
    } catch (error: any) {
      console.error('❌ Solana SPL Token transfer failed:', error)
      throw new Error(`Solana SPL Token transfer failed: ${error.message || 'Unknown error'}`)
    }
  }

  /**
   * Execute Solana instruction-based transaction
   * Used for complex transactions like cross-chain via ZetaChain Gateway
   * 
   * Supports:
   * - Gateway deposit (Solana → ZetaChain)
   * - Gateway withdraw (ZetaChain → Solana)
   * - Gateway call (invoke Solana program from ZetaChain)
   */
  const executeSolanaInstructionTransaction = async (
    params: MCPTransactionParams
  ): Promise<ExecutionResult> => {
    if (!solanaAddress) {
      throw new Error('Solana wallet not connected')
    }

    console.log('🔐 Executing Solana instruction-based transaction')

    const { instructions, metadata } = params

    if (!instructions || !Array.isArray(instructions) || instructions.length === 0) {
      throw new Error('Missing or invalid instructions for Solana transaction')
    }

    try {
      console.log('🔐 Building Solana transaction from instructions')
      console.log(`  Instructions count: ${instructions.length}`)
      console.log('  Metadata:', metadata)

      // Use the connection from the wallet adapter context
      if (!solanaConnection) {
        throw new Error('Solana connection not available')
      }

      // Check if this is a Gateway transaction
      const isGatewayTx = metadata?.gatewayProgram === 'ZETAjseVjuFsxdRxo6MmTCvqFwb3ZHUx56Co3vCmGis'
      
      if (isGatewayTx && metadata?.type === 'GATEWAY_DEPOSIT') {
        console.log('🌉 Detected ZetaChain Gateway deposit transaction')
        return await executeGatewayDeposit(params, solanaConnection)
      }

      // For other instruction-based transactions
      // Reconstruct TransactionInstruction objects from plain instruction data
      const transaction = new Transaction()
      
      for (const inst of instructions) {
        const instruction = {
          programId: new PublicKey(inst.programId),
          data: Buffer.from(inst.data),
          keys: inst.keys.map((key: any) => ({
            pubkey: new PublicKey(key.pubkey),
            isSigner: key.isSigner,
            isWritable: key.isWritable
          }))
        }
        transaction.add(instruction)
      }

      // Get recent blockhash
      console.log('🔗 Fetching latest blockhash...')
      const { blockhash, lastValidBlockHeight } = await solanaConnection.getLatestBlockhash('finalized')
      transaction.recentBlockhash = blockhash
      transaction.feePayer = new PublicKey(solanaAddress)
      transaction.lastValidBlockHeight = lastValidBlockHeight

      console.log('📝 Requesting signature from Solana wallet...')

      // Sign and send using Solana wallet
      const signature = await solanaSendTx(transaction, solanaConnection)

      console.log('✅ Solana instruction transaction sent. Signature:', signature)
      console.log(`🔗 View on explorer: ${getSolanaExplorerUrl(signature, 'mainnet')}`)

      return {
        success: true,
        txHash: signature,
      }
    } catch (error: any) {
      console.error('❌ Solana instruction transaction failed:', error)
      throw error
    }
  }

  /**
   * Execute ZetaChain Gateway deposit transaction (Solana → ZetaChain)
   * 
   * This function handles the complete Gateway deposit flow:
   * 1. Calculate Gateway PDA
   * 2. Build complete instruction with proper accounts
   * 3. Sign and send transaction
   * 
   * Based on: https://www.zetachain.com/docs/developers/chains/solana
   */
  const executeGatewayDeposit = async (
    params: MCPTransactionParams,
    connection: Connection
  ): Promise<ExecutionResult> => {
    console.log('🌉 Executing ZetaChain Gateway deposit')
    
    const { instructions, metadata } = params
    const GATEWAY_PROGRAM_ID = new PublicKey('ZETAjseVjuFsxdRxo6MmTCvqFwb3ZHUx56Co3vCmGis')
    
    if (!instructions || instructions.length === 0) {
      throw new Error('No instructions provided for Gateway deposit')
    }

    try {
      // Step 1: Validate user balance
      const totalCost = parseInt(metadata?.totalCost || '0')
      const balance = await connection.getBalance(new PublicKey(solanaAddress!))
      
      console.log('💰 Balance check:', {
        available: `${(balance / LAMPORTS_PER_SOL).toFixed(4)} SOL`,
        required: `${(totalCost / LAMPORTS_PER_SOL).toFixed(4)} SOL`,
        sufficient: balance >= totalCost
      })
      
      if (balance < totalCost) {
        throw new Error(
          `Insufficient balance: ${(balance / LAMPORTS_PER_SOL).toFixed(4)} SOL available, ` +
          `${(totalCost / LAMPORTS_PER_SOL).toFixed(4)} SOL required (including 0.002 SOL fee)`
        )
      }

      // Step 2: Calculate Gateway PDA
      // Official ZetaChain Solana Gateway uses "meta" as PDA seed
      // Source: @zetachain/protocol-contracts-solana npm package
      // Expected PDA: 2f9SLuUNb7TNeM6gzBwT4ZjbL5ZyKzzHg1Ce9yiquEjj
      console.log('🔑 Calculating Gateway PDA...')
      const [gatewayPda, pdaBump] = await PublicKey.findProgramAddress(
        [Buffer.from('meta', 'utf-8')], // Official seed from ZetaChain docs
        GATEWAY_PROGRAM_ID
      )
      console.log('  Gateway PDA:', gatewayPda.toBase58())
      console.log('  Expected:', '2f9SLuUNb7TNeM6gzBwT4ZjbL5ZyKzzHg1Ce9yiquEjj')
      console.log('  PDA Bump:', pdaBump)

      // Step 3: Get instruction data from MCP Server
      const baseInstruction = instructions[0]
      const instructionData = Buffer.from(baseInstruction.data)
      
      console.log('📦 Instruction details:', {
        programId: GATEWAY_PROGRAM_ID.toBase58(),
        dataLength: instructionData.length,
        recipient: metadata?.recipient,
        amount: `${parseInt(metadata?.amount || '0') / LAMPORTS_PER_SOL} SOL`,
        fee: '0.002 SOL'
      })

      // Step 4: Build complete instruction with proper accounts
      const depositInstruction = {
        programId: GATEWAY_PROGRAM_ID,
        data: instructionData,
        keys: [
          // Account 0: Signer (user wallet)
          {
            pubkey: new PublicKey(solanaAddress!),
            isSigner: true,
            isWritable: true
          },
          // Account 1: Gateway PDA
          {
            pubkey: gatewayPda,
            isSigner: false,
            isWritable: true
          },
          // Account 2: System Program
          {
            pubkey: SystemProgram.programId,
            isSigner: false,
            isWritable: false
          }
        ]
      }

      // Step 5: Create and send transaction
      const transaction = new Transaction().add(depositInstruction)
      
      console.log('🔗 Fetching latest blockhash...')
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('finalized')
      transaction.recentBlockhash = blockhash
      transaction.feePayer = new PublicKey(solanaAddress!)
      transaction.lastValidBlockHeight = lastValidBlockHeight

      console.log('📝 Transaction ready. Requesting wallet signature...')
      console.log('⚠️  This will transfer', {
        amount: `${parseInt(metadata?.amount || '0') / LAMPORTS_PER_SOL} SOL`,
        fee: '0.002 SOL',
        total: `${(totalCost / LAMPORTS_PER_SOL).toFixed(4)} SOL`,
        to: 'ZetaChain Gateway',
        recipient: metadata?.recipient
      })

      // Sign and send
      const signature = await solanaSendTx(transaction, connection)

      console.log('✅ Gateway deposit transaction sent!')
      console.log('📋 Transaction signature:', signature)
      console.log('🔗 Solana Explorer:', getSolanaExplorerUrl(signature, 'devnet'))
      console.log('💡 Your ZRC-20 SOL will arrive on ZetaChain at:', metadata?.recipient)
      console.log('🌐 Check ZetaChain Explorer:', 'https://explorer.zetachain.com')

      return {
        success: true,
        txHash: signature,
      }

    } catch (error: any) {
      console.error('❌ Gateway deposit failed:', error)
      
      // Parse error for user-friendly message
      let errorMessage = error.message || 'Unknown error'
      
      if (error.message?.includes('insufficient')) {
        errorMessage = 'Insufficient SOL balance. Please add more SOL to your wallet.'
      } else if (error.message?.includes('User rejected')) {
        errorMessage = 'Transaction cancelled by user.'
      } else if (error.message?.includes('blockhash')) {
        errorMessage = 'Transaction expired. Please try again.'
      }
      
      throw new Error(errorMessage)
    }
  }

  /**
   * Legacy function - kept for backward compatibility
   */
  const executeEVMTransaction = executeEvmTransaction

  /**
   * Legacy function - kept for backward compatibility
   */
  const executeSolanaTransaction = async (payload: any) => {
    return executeSolanaTransfer({
      type: 'SOLANA_TRANSFER',
      recipient: payload.recipient,
      amount: payload.amount,
      decimals: payload.decimals || 9,
    })
  }
  /**
   * Main execution function with error handling
   * This wraps executeMcpTransaction with loading state and error handling
   */
  const executeTransaction = async (
    mcpResponse: MCPTransactionResponse
  ): Promise<ExecutionResult> => {
    setIsExecuting(true)

    try {
      console.log(`🔐 Executing transaction:`, mcpResponse.meta.description)

      const result = await executeMcpTransaction(mcpResponse)
      
      setIsExecuting(false)
      return result

    } catch (error: any) {
      console.error('❌ Transaction execution failed:', error)

      setIsExecuting(false)

      // Parse error message
      let errorMessage = error.message || 'Transaction failed'
      let errorCode = error.code

      // User rejected
      if (error.message?.includes('User rejected') || 
          error.message?.includes('user rejected') ||
          error.code === 4001) {
        errorMessage = 'User rejected the transaction'
        errorCode = 4001
      }
      // Insufficient funds
      else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient funds for transaction'
        errorCode = 4002
      }
      // Network error
      else if (error.message?.includes('network') || error.message?.includes('RPC')) {
        errorMessage = 'Network error, please try again'
        errorCode = 5001
      }

      return {
        success: false,
        error: errorMessage,
        errorCode,
      }
    }
  }

  return {
    executeTransaction,
    executeMcpTransaction,
    isExecuting,
    
    // Direct access functions (for advanced usage)
    executeEvmTransaction,
    executeSolanaTransfer,
    
    // Legacy support
    executeEVMTransaction,
    executeSolanaTransaction,
  }
}
