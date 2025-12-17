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
import AccountModal from './AccountModal'
import NetworkSelectorModal from './NetworkSelectorModal'

export default function WalletConnectButton() {
  const [showModal, setShowModal] = useState(false)
  const [walletType, setWalletType] = useState<'evm' | 'solana' | null>(null)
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

  const handleConnect = (type: 'evm' | 'solana') => {
    setWalletType(type)
  }

  const handleEVMConnect = async (connectorId: string) => {
    const connector = connectors.find(c => c.id === connectorId)
    if (connector) {
      evmConnect({ connector })
      setShowModal(false)
      setWalletType(null)
    }
  }

  const handleSolanaConnect = async (walletName: string) => {
    const wallet = solanaWallets.find(w => w.name === walletName)
    if (wallet) {
      try {
        await solanaConnect(wallet)
        setShowModal(false)
        setWalletType(null)
      } catch (error) {
        console.error('Failed to connect Solana wallet:', error)
      }
    }
  }

  const handleDisconnect = () => {
    if (evmConnected) {
      evmDisconnect()
    }
    if (solanaConnected) {
      solanaDisconnect()
    }
    setShowModal(false)
  }

  return (
    <>
      {/* Connect Button */}
      {!isConnected ? (
        <button
          onClick={() => setShowModal(true)}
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
              className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 rounded-xl transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed hover:scale-105 active:scale-95 active:animate-bounce-once"
            >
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
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
                {displayAddress}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </div>
          </button>
        </div>
      )}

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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md">
            {!walletType ? (
              <>
                <h2 className="text-xl font-bold mb-4">Select Chain</h2>
                <div className="space-y-2">
                  <button
                    onClick={() => handleConnect('evm')}
                    className="w-full p-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-left"
                  >
                    <div className="font-semibold">EVM Chains</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Ethereum, BSC, ZetaChain
                    </div>
                  </button>
                  <button
                    onClick={() => handleConnect('solana')}
                    className="w-full p-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-left"
                  >
                    <div className="font-semibold">Solana</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Solana Mainnet & Devnet
                    </div>
                  </button>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full mt-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  Cancel
                </button>
              </>
            ) : walletType === 'evm' ? (
              <>
                <button
                  onClick={() => setWalletType(null)}
                  className="mb-4 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  ← Back
                </button>
                <h2 className="text-xl font-bold mb-4">Select EVM Wallet</h2>
                <div className="space-y-2">
                  {connectors.map((connector) => (
                    <button
                      key={connector.id}
                      onClick={() => handleEVMConnect(connector.id)}
                      className="w-full p-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-left"
                    >
                      {connector.name}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => setWalletType(null)}
                  className="mb-4 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  ← Back
                </button>
                <h2 className="text-xl font-bold mb-4">Select Solana Wallet</h2>
                {solanaWallets.length === 0 ? (
                  <div className="text-center py-8 text-gray-600 dark:text-gray-400">
                    No Solana wallets detected. Please install a Solana wallet extension.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {solanaWallets.map((wallet) => (
                      <button
                        key={wallet.uniqueId || wallet.name}
                        onClick={() => handleSolanaConnect(wallet.name)}
                        className="w-full p-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-left"
                      >
                        {wallet.name}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
