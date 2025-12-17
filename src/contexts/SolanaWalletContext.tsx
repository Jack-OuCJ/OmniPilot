/**
 * Solana Wallet Context Adapter
 * Adapts @solana/wallet-adapter-react to the existing context interface
 * 
 * This allows us to use the official Solana Wallet Adapter (which supports MetaMask Snaps via Solflare)
 * while maintaining compatibility with the existing UI components.
 */

'use client'

import React, { createContext, useContext, ReactNode, useMemo } from 'react'
import { Connection, Transaction } from '@solana/web3.js'
import { useWallet, useConnection } from '@solana/wallet-adapter-react'

// Define Wallet type based on Wallet Standard (Mocked for compatibility)
interface WalletStandardWallet {
  name: string
  icon?: string
  chains: string[]
  accounts: any[]
  features: Record<string, any>
  uniqueId?: string // Unique identifier to handle duplicate wallet names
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
  
  // Connection
  connection: Connection | null
  
  // Loading state
  isConnecting: boolean
}

const SolanaWalletContext = createContext<SolanaWalletContextType | null>(null)

interface SolanaWalletProviderProps {
  children: ReactNode
  endpoint?: string // Ignored, handled by SolanaProvider
}

export function SolanaWalletProvider({ children }: SolanaWalletProviderProps) {
  const { connection } = useConnection()
  const { 
    wallet: adapterWallet, 
    connect: adapterConnect, 
    disconnect: adapterDisconnect, 
    select, 
    wallets, 
    publicKey, 
    sendTransaction,
    connected, 
    connecting 
  } = useWallet()

  // Map adapter wallets to WalletStandardWallet shape
  const availableWallets = useMemo(() => {
    return wallets.map((w, index) => ({
      name: w.adapter.name,
      icon: w.adapter.icon,
      chains: ['solana:devnet'], // Dummy chain
      accounts: [], 
      features: {},
      // Add unique id to handle duplicate wallet names
      uniqueId: `${w.adapter.name}-${w.readyState}-${index}`
    }))
  }, [wallets])

  const wallet = useMemo(() => {
     if (!adapterWallet) return null
     return {
        name: adapterWallet.adapter.name,
        icon: adapterWallet.adapter.icon,
        chains: ['solana:devnet'],
        accounts: publicKey ? [{ address: publicKey.toBase58() }] : [],
        features: {}
     }
  }, [adapterWallet, publicKey])

  const connect = async (selectedWallet: WalletStandardWallet) => {
      try {
        // Find the matching wallet adapter from the wallets list
        const matchingWallet = wallets.find(w => {
          // Match by uniqueId first (most reliable), then by name
          if (selectedWallet.uniqueId) {
            return selectedWallet.uniqueId.startsWith(w.adapter.name)
          }
          return w.adapter.name === selectedWallet.name
        })
        
        if (!matchingWallet) {
          throw new Error(`Wallet ${selectedWallet.name} not found`)
        }
        
        // Select the wallet first
        select(matchingWallet.adapter.name)
        
        // Wait a bit longer for the wallet selection to be processed
        await new Promise(resolve => setTimeout(resolve, 100))
        
        // Now connect to the selected wallet
        await adapterConnect()
      } catch (error) {
        console.error('Failed to connect to Solana wallet:', error)
        throw error
      }
  }

  const disconnect = async () => {
      await adapterDisconnect()
  }

  const signAndSendTransaction = async (
    transaction: Transaction,
    _connection: Connection // Ignored, adapter uses its own connection or we pass it
  ): Promise<string> => {
      // Note: sendTransaction from useWallet automatically signs and sends
      return await sendTransaction(transaction, connection)
  }

  const value: SolanaWalletContextType = {
    wallet,
    address: publicKey ? publicKey.toBase58() : null,
    isConnected: connected,
    availableWallets,
    connect,
    disconnect,
    signAndSendTransaction,
    connection,
    isConnecting: connecting,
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
