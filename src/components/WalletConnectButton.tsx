/**
 * Wallet Connect Button
 * Unified wallet connection UI for both EVM and Solana
 * RainbowKit-style UI with network selector and account modal
 */

'use client'

import { useState } from 'react'
import { useConnect, useDisconnect, useAccount } from 'wagmi'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'
import { useUnifiedWallet } from '@/hooks/useUnifiedWallet'
import { useWalletBalance } from '@/hooks/useWalletBalance'
import { Wallet, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import AccountModal from './AccountModal'
import NetworkSelectorModal from './NetworkSelectorModal'
import WalletModal from './WalletModal'
import MetaMaskConnectingModal from './MetaMaskConnectingModal'

// Network icon mapping - must match the exact chain names from wagmi
const NETWORK_ICONS: Record<string, string> = {
  'Ethereum': '/icons/ethereum-eth-logo.svg',
  'Sepolia': '/icons/ethereum-eth-logo.svg',
  'BNB Smart Chain': '/icons/bnb-bnb-logo.svg',
  'BNB Smart Chain Testnet': '/icons/bnb-bnb-logo.svg',
  'ZetaChain Mainnet': '/icons/zeta-chain-logo.png',
  'ZetaChain Athens Testnet': '/icons/zeta-chain-logo.png',
  'Solana': '/icons/solana-sol-logo.svg',
}

export default function WalletConnectButton() {
  const [showWalletModal, setShowWalletModal] = useState(false)
  const [showConnectingModal, setShowConnectingModal] = useState(false)
  const [showAccountModal, setShowAccountModal] = useState(false)
  const [showNetworkModal, setShowNetworkModal] = useState(false)
  
  // EVM
  const { connectors, connect: evmConnect } = useConnect()
  const { disconnect: evmDisconnect } = useDisconnect()
  const { isConnected: evmConnected } = useAccount()
  
  // Solana
  const { 
    connect: solanaConnect, 
    disconnect: solanaDisconnect,
    availableWallets: solanaWallets,
    isConnected: solanaConnected,
  } = useSolanaWallet()
  
  // Unified state
  const { address, displayAddress, displayChain, isConnected } = useUnifiedWallet()
  
  // Balance
  const { displayBalance } = useWalletBalance()


  const handleSelectWallet = async (walletType: 'metamask') => {
    setShowWalletModal(false)
    setShowConnectingModal(true)
    
    // Find MetaMask connector
    const metamaskConnector = connectors.find(c => 
      c.name.toLowerCase().includes('metamask') || 
      c.id.toLowerCase().includes('metamask')
    )
    
    if (metamaskConnector) {
      try {
        await evmConnect({ connector: metamaskConnector })
        setShowConnectingModal(false)
      } catch (error) {
        console.error('Failed to connect MetaMask:', error)
        // Keep the modal open so user can retry
      }
    }
  }

  const handleRetryConnection = () => {
    setShowConnectingModal(false)
    setShowWalletModal(true)
  }

  const handleDisconnect = () => {
    if (evmConnected) {
      evmDisconnect()
    }
    if (solanaConnected) {
      solanaDisconnect()
    }
  }


  return (
    <>
      {/* Connect Button */}
      {!isConnected ? (
        <button
          onClick={() => setShowWalletModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Wallet className="w-4 h-4" />
          Connect Wallet
        </button>
      ) : (
        <div className="flex items-center gap-2">
          {/* Network Button - Show for both EVM and Solana, but only EVM can switch */}
          {(evmConnected || solanaConnected) && (
            <button
              onClick={() => evmConnected && setShowNetworkModal(true)}
              disabled={solanaConnected && !evmConnected}
              className="flex items-center gap-2.5 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 rounded-xl transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed hover:scale-105 active:scale-95 active:animate-bounce-once"
            >
              {displayChain && NETWORK_ICONS[displayChain] && (
                <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                  <Image 
                    src={NETWORK_ICONS[displayChain]} 
                    alt={displayChain}
                    width={28}
                    height={28}
                    className="rounded-full object-contain"
                    style={{ maxWidth: '28px', maxHeight: '28px' }}
                  />
                </div>
              )}
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {displayChain}
              </span>
              {evmConnected && <ChevronDown className="w-4 h-4 text-gray-500" />}
            </button>
          )}

          {/* Account Button */}
          <button
            onClick={() => setShowAccountModal(true)}
            className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 rounded-xl transition-all shadow-sm hover:scale-105 active:scale-95 active:animate-bounce-once"
          >
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {displayBalance}
            </span>
            {/* Account Avatar */}
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="text-xs">🌍</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
                {displayAddress}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </div>
          </button>
        </div>
      )}

      {/* Wallet Selection Modal */}
      <WalletModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        onSelectWallet={handleSelectWallet}
        isConnecting={false}
      />

      {/* MetaMask Connecting Modal */}
      <MetaMaskConnectingModal
        isOpen={showConnectingModal}
        onClose={() => setShowConnectingModal(false)}
        onRetry={handleRetryConnection}
      />

      {/* Account Modal */}
      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        address={address || ''}
        balance={displayBalance}
        chainName={displayChain || ''}
        onDisconnect={handleDisconnect}
      />

      {/* Network Selector Modal */}
      {evmConnected && (
        <NetworkSelectorModal
          isOpen={showNetworkModal}
          onClose={() => setShowNetworkModal(false)}
        />
      )}
    </>
  )
}
