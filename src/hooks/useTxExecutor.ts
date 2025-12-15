/**
 * OmniPilot - Transaction Executor Hook
 * Handles transaction signing and broadcasting
 */

import { useState } from 'react'
import { useWalletClient, useSwitchChain, useAccount } from 'wagmi'
import { parseEther, parseGwei } from 'viem'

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
  const { address } = useAccount()
  const { data: walletClient } = useWalletClient()
  const { switchChainAsync } = useSwitchChain()
  const [isExecuting, setIsExecuting] = useState(false)

  /**
   * Execute transaction from MCP Server response
   */
  const executeTransaction = async (
    transactionRequest: TransactionRequest
  ): Promise<ExecutionResult> => {
    setIsExecuting(true)

    try {
      // Validate wallet connection
      if (!walletClient || !address) {
        throw new Error('Wallet not connected')
      }

      const { payload } = transactionRequest
      const { chainId, to, data, value, gasLimit } = payload

      console.log('🔐 Executing transaction:', transactionRequest.meta.description)
      console.log('Transaction payload:', payload)

      // Check if we need to switch chain
      const currentChainId = walletClient.chain?.id
      if (currentChainId !== chainId) {
        console.log(`🔄 Switching network from ${currentChainId} to ${chainId}...`)
        
        try {
          await switchChainAsync({ chainId })
          // Wait for chain switch to complete
          await new Promise(resolve => setTimeout(resolve, 1500))
          console.log('✅ Network switched successfully')
        } catch (switchError: any) {
          throw new Error(`Failed to switch network: ${switchError.message}`)
        }
      }

      // Prepare transaction
      const txParams: any = {
        account: address,
        to: to as `0x${string}`,
        data: data as `0x${string}`,
        value: BigInt(value),
        chain: walletClient.chain,
      }

      // Add gas limit if provided
      if (gasLimit) {
        txParams.gas = BigInt(gasLimit)
      }

      console.log('📝 Requesting signature from wallet...')
      
      // Sign and send transaction
      const txHash = await walletClient.sendTransaction(txParams)
      
      console.log('✅ Transaction signed and sent:', txHash)

      return {
        success: true,
        txHash,
      }

    } catch (error: any) {
      console.error('❌ Transaction execution failed:', error)

      // Parse error message
      let errorMessage = error.message || 'Unknown error'
      let errorCode = 0

      // User rejected transaction
      if (error.message?.includes('User rejected') || 
          error.message?.includes('User denied') ||
          error.code === 4001) {
        errorMessage = 'Transaction rejected by user'
        errorCode = 4001
      }
      // Insufficient funds
      else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient balance for transaction'
        errorCode = 4002
      }
      // Network error
      else if (error.message?.includes('network') || error.message?.includes('Failed to switch')) {
        errorMessage = error.message
        errorCode = 4003
      }
      // Gas estimation failed
      else if (error.message?.includes('gas')) {
        errorMessage = `Gas estimation failed: ${error.message}`
        errorCode = 4004
      }

      return {
        success: false,
        error: errorMessage,
        errorCode,
      }

    } finally {
      setIsExecuting(false)
    }
  }

  return {
    executeTransaction,
    isExecuting,
  }
}
