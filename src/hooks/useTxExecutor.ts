/**
 * OmniPilot - Transaction Executor Hook
 * Handles transaction signing and broadcasting for both EVM and Solana
 * Updated to work with MCP architecture (receives pre-built transaction data)
 */

import { useState } from 'react'
import { useWalletClient, useSwitchChain, useAccount } from 'wagmi'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'
import { Connection, Transaction, SystemProgram, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import { SOLANA_RPC } from '@/lib/rpcConfig'

// MCP Transaction Response - standardized format from MCP Server
export interface MCPTransactionParams {
  // EVM transaction fields
  to?: string
  data?: string
  value?: string
  chainId?: number
  gasLimit?: string
  
  // Solana transaction fields
  type?: 'SOLANA_TRANSFER'
  recipient?: string
  amount?: string
  decimals?: number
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
  const { switchChainAsync } = useSwitchChain()
  
  // Solana hooks
  const { signAndSendTransaction: solanaSendTx, address: solanaAddress, connection: solanaConnection } = useSolanaWallet()
  
  const [isExecuting, setIsExecuting] = useState(false)

  /**
   * Execute MCP transaction (universal handler)
   * This is the main function that frontend calls - it works with any MCP transaction
   */
  const executeMcpTransaction = async (
    mcpResponse: MCPTransactionResponse
  ): Promise<ExecutionResult> => {
    const { params } = mcpResponse

    // Detect transaction type
    if (params.type === 'SOLANA_TRANSFER') {
      return executeSolanaTransfer(params)
    } else if (params.to && params.chainId !== undefined) {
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

    const { chainId, to, data, value, gasLimit } = params

    console.log('🔐 Executing EVM transaction')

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
      console.log(`🔗 View on explorer: https://explorer.solana.com/tx/${signature}`)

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
