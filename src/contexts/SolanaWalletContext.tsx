/**
 * Solana Wallet Context using Wallet Standard
 * Provides unified interface for Solana wallet connections
 * 
 * Supports:
 * - Wallet detection via Wallet Standard
 * - Connect/disconnect operations
 * - Transaction signing (signAndSendTransaction preferred, fallback to signTransaction)
 */

'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Connection, PublicKey, Transaction, VersionedTransaction } from '@solana/web3.js'
import { useWallets } from '@wallet-standard/react'

// Define Wallet type based on Wallet Standard
interface WalletStandardWallet {
  name: string
  icon?: string
  chains: string[]
  accounts: any[]
  features: Record<string, any>
}

// Solana wallet feature types
interface SolanaSignAndSendTransactionFeature {
  'solana:signAndSendTransaction': {
    version: string
    supportedTransactionVersions: readonly ('legacy' | number)[]
    signAndSendTransaction: (options: {
      transaction: Transaction | VersionedTransaction
      chain?: string
    }) => Promise<{ signature: string }>
  }
}

interface SolanaSignTransactionFeature {
  'solana:signTransaction': {
    version: string
    supportedTransactionVersions: readonly ('legacy' | number)[]
    signTransaction: (options: {
      transaction: Transaction | VersionedTransaction
      chain?: string
    }) => Promise<{ signedTransaction: Transaction | VersionedTransaction }>
  }
}

interface SolanaWalletContextType {
  // Wallet state
  wallet: WalletStandardWallet | null
  address: string | null
  isConnected: boolean
  
  // Available wallets
  availableWallets: WalletStandardWallet[]
  
  // Actions
  connect: (wallet: WalletStandardWallet) => Promise<void>
  disconnect: () => void
  
  // Transaction
  signAndSendTransaction: (transaction: Transaction, connection: Connection) => Promise<string>
  
  // Loading state
  isConnecting: boolean
}

const SolanaWalletContext = createContext<SolanaWalletContextType | null>(null)

interface SolanaWalletProviderProps {
  children: ReactNode
  endpoint?: string
}

export function SolanaWalletProvider({ children, endpoint = 'https://api.devnet.solana.com' }: SolanaWalletProviderProps) {
  const wallets = useWallets()
  const [wallet, setWallet] = useState<WalletStandardWallet | null>(null)
  const [address, setAddress] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  
  // Filter Solana wallets from Wallet Standard
  const availableWallets = (wallets as unknown as WalletStandardWallet[]).filter((w: WalletStandardWallet) => 
    w.chains.some((chain: string) => chain.startsWith('solana:'))
  )

  /**
   * Connect to a Solana wallet
   */
  const connect = async (selectedWallet: WalletStandardWallet) => {
    try {
      setIsConnecting(true)
      
      // Get the connect feature
      const connectFeature = selectedWallet.features['standard:connect']
      if (!connectFeature) {
        throw new Error('Wallet does not support standard:connect')
      }

      // Connect and get accounts
      const result = await connectFeature.connect()
      
      if (result.accounts && result.accounts.length > 0) {
        const account = result.accounts[0]
        const publicKey = new PublicKey(account.address)
        
        setWallet(selectedWallet)
        setAddress(publicKey.toBase58())
        
        console.log('✅ Solana wallet connected:', publicKey.toBase58())
      } else {
        throw new Error('No accounts returned from wallet')
      }
    } catch (error) {
      console.error('Failed to connect Solana wallet:', error)
      throw error
    } finally {
      setIsConnecting(false)
    }
  }

  /**
   * Disconnect from current wallet
   */
  const disconnect = () => {
    if (wallet && wallet.features['standard:disconnect']) {
      wallet.features['standard:disconnect'].disconnect()
    }
    
    setWallet(null)
    setAddress(null)
    
    console.log('🔌 Solana wallet disconnected')
  }

  /**
   * Sign and send transaction
   * Prefers signAndSendTransaction, falls back to signTransaction + sendRawTransaction
   */
  const signAndSendTransaction = async (
    transaction: Transaction,
    connection: Connection
  ): Promise<string> => {
    if (!wallet || !address) {
      throw new Error('Wallet not connected')
    }

    // Try signAndSendTransaction first (preferred)
    const signAndSendFeature = wallet.features['solana:signAndSendTransaction'] as 
      SolanaSignAndSendTransactionFeature['solana:signAndSendTransaction'] | undefined
    
    if (signAndSendFeature) {
      console.log('📝 Using signAndSendTransaction...')
      
      const result = await signAndSendFeature.signAndSendTransaction({
        transaction,
      })
      
      return result.signature
    }

    // Fallback to signTransaction + sendRawTransaction
    const signFeature = wallet.features['solana:signTransaction'] as 
      SolanaSignTransactionFeature['solana:signTransaction'] | undefined
    
    if (signFeature) {
      console.log('📝 Using signTransaction + sendRawTransaction...')
      
      const result = await signFeature.signTransaction({
        transaction,
      })
      
      const signature = await connection.sendRawTransaction(
        result.signedTransaction.serialize()
      )
      
      return signature
    }

    throw new Error('Wallet does not support transaction signing')
  }

  const value: SolanaWalletContextType = {
    wallet,
    address,
    isConnected: !!wallet && !!address,
    availableWallets,
    connect,
    disconnect,
    signAndSendTransaction,
    isConnecting,
  }

  return (
    <SolanaWalletContext.Provider value={value}>
      {children}
    </SolanaWalletContext.Provider>
  )
}

/**
 * Hook to access Solana wallet context
 */
export function useSolanaWallet() {
  const context = useContext(SolanaWalletContext)
  
  if (!context) {
    throw new Error('useSolanaWallet must be used within SolanaWalletProvider')
  }
  
  return context
}

