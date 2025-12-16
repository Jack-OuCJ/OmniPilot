/**
 * OmniPilot - Transaction Executor Hook
 * Handles transaction signing and broadcasting for both EVM and Solana
 */

import { useState } from 'react'
import { useWalletClient, useSwitchChain, useAccount } from 'wagmi'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'
import { Connection, Transaction, SystemProgram, PublicKey } from '@solana/web3.js'

// EVM transaction
export interface EVMUnsignedTransaction {
  chainId: number
  to: string
  data: string
  value: string
  gasLimit?: string
}

// Solana transaction
export interface SolanaUnsignedTransaction {
  cluster: 'mainnet-beta' | 'testnet' | 'devnet'
  instructions: Array<{
    programId: string
    keys: Array<{
      pubkey: string
      isSigner: boolean
      isWritable: boolean
    }>
    data: string
  }>
}

export type UnsignedTransaction = EVMUnsignedTransaction | SolanaUnsignedTransaction

export interface TransactionRequest {
  action: 'SIGN_REQUEST'
  payload: UnsignedTransaction
  meta: {
    description: string
    intent: any
    chainType: 'evm' | 'solana'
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
  const { signAndSendTransaction: solanaSendTx, address: solanaAddress } = useSolanaWallet()
  
  const [isExecuting, setIsExecuting] = useState(false)

  /**
   * Execute EVM transaction
   */
  const executeEVMTransaction = async (
    payload: EVMUnsignedTransaction
  ): Promise<ExecutionResult> => {
    if (!walletClient || !evmAddress) {
      throw new Error('EVM wallet not connected')
    }

    const { chainId, to, data, value, gasLimit } = payload

    console.log('🔐 Executing EVM transaction')

    // Check if we need to switch chain
    const currentChainId = walletClient.chain?.id
    if (currentChainId !== chainId) {
      console.log(`🔄 Switching network from ${currentChainId} to ${chainId}...`)
      
      try {
        await switchChainAsync({ chainId })
        await new Promise(resolve => setTimeout(resolve, 1500))
        console.log('✅ Network switched successfully')
      } catch (switchError: any) {
        throw new Error(`Failed to switch network: ${switchError.message}`)
      }
    }

    // Prepare transaction
    const txParams: any = {
      account: evmAddress,
      to: to as `0x${string}`,
      data: data as `0x${string}`,
      value: BigInt(value),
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
   * Execute Solana transaction
   */
  const executeSolanaTransaction = async (
    payload: SolanaUnsignedTransaction
  ): Promise<ExecutionResult> => {
    if (!solanaAddress) {
      throw new Error('Solana wallet not connected')
    }

    console.log('🔐 Executing Solana transaction')

    // Get RPC endpoint
    const rpcEndpoint = payload.cluster === 'mainnet-beta'
      ? 'https://api.mainnet-beta.solana.com'
      : payload.cluster === 'testnet'
      ? 'https://api.testnet.solana.com'
      : 'https://api.devnet.solana.com'

    const connection = new Connection(rpcEndpoint, 'confirmed')

    // Build transaction
    const transaction = new Transaction()
    
    for (const ix of payload.instructions) {
      const keys = ix.keys.map(k => ({
        pubkey: new PublicKey(k.pubkey),
        isSigner: k.isSigner,
        isWritable: k.isWritable,
      }))
      
      transaction.add({
        programId: new PublicKey(ix.programId),
        keys,
        data: Buffer.from(ix.data, 'base64'),
      })
    }

    // Get recent blockhash
    const { blockhash } = await connection.getLatestBlockhash()
    transaction.recentBlockhash = blockhash
    transaction.feePayer = new PublicKey(solanaAddress)

    console.log('📝 Requesting signature from Solana wallet...')

    // Sign and send via Wallet Standard
    const signature = await solanaSendTx(transaction, connection)
    
    console.log('✅ Solana transaction signed and sent:', signature)

    return {
      success: true,
      txHash: signature,
    }
  }

  /**
   * Execute transaction from MCP Server response
   * Automatically detects and handles EVM or Solana transactions
   */
  const executeTransaction = async (
    transactionRequest: TransactionRequest
  ): Promise<ExecutionResult> => {
    setIsExecuting(true)

    try {
      const { payload, meta } = transactionRequest
      const chainType = meta.chainType

      console.log(`🔐 Executing ${chainType.toUpperCase()} transaction:`, meta.description)

      if (chainType === 'evm') {
        return await executeEVMTransaction(payload as EVMUnsignedTransaction)
      } else if (chainType === 'solana') {
        return await executeSolanaTransaction(payload as SolanaUnsignedTransaction)
      } else {
        throw new Error(`Unsupported chain type: ${chainType}`)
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
