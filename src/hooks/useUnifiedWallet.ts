/**
 * Unified Wallet Hook
 * Provides a single interface for both EVM and Solana wallets
 * 
 * Usage:
 * - const { address, chainType, isConnected, ... } = useUnifiedWallet()
 */

'use client'

import { useAccount as useWagmiAccount } from 'wagmi'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'

export type ChainType = 'evm' | 'solana'

export interface UnifiedWalletState {
  // Common fields
  address: string | null
  isConnected: boolean
  chainType: ChainType | null
  
  // EVM specific
  evmChainId: number | undefined
  evmChainName: string | undefined
  
  // Solana specific
  solanaWalletName: string | undefined
  
  // Display info
  displayAddress: string | null
  displayChain: string | null
}

/**
 * Hook that unifies EVM (wagmi) and Solana wallet states
 * Returns a consistent interface regardless of which chain is connected
 */
export function useUnifiedWallet(): UnifiedWalletState {
  // EVM wallet state (wagmi)
  const { 
    address: evmAddress, 
    isConnected: evmConnected,
    chain: evmChain,
  } = useWagmiAccount()
  
  // Solana wallet state (Wallet Standard)
  const {
    address: solanaAddress,
    isConnected: solanaConnected,
    wallet: solanaWallet,
  } = useSolanaWallet()
  
  // Determine which wallet is connected
  const isEvmConnected = evmConnected && !!evmAddress
  const isSolanaConnected = solanaConnected && !!solanaAddress
  
  // Determine active wallet - if both connected, Solana takes priority for display
  // (This shouldn't happen normally, but handle it gracefully)
  const address = isSolanaConnected ? solanaAddress : isEvmConnected ? evmAddress : null
  const isConnected = isEvmConnected || isSolanaConnected
  const chainType: ChainType | null = isSolanaConnected ? 'solana' : isEvmConnected ? 'evm' : null
  
  // Format address for display (shorten)
  const displayAddress = address 
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null
  
  // Display chain info - prioritize Solana if connected
  const displayChain = isSolanaConnected
    ? 'Solana'
    : isEvmConnected 
    ? evmChain?.name || 'EVM'
    : null
  
  return {
    address,
    isConnected,
    chainType,
    evmChainId: evmChain?.id,
    evmChainName: evmChain?.name,
    solanaWalletName: solanaWallet?.name,
    displayAddress,
    displayChain,
  }
}
