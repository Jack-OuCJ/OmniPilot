/**
 * Network Selector Modal Component
 * Allows switching between different blockchain networks
 * Requires wallet signature for network switching
 */

'use client'

import { useEffect, useRef } from 'react'
import { X, Check } from 'lucide-react'
import { useAccount, useSwitchChain, useChainId, useDisconnect } from 'wagmi'
import { mainnet, sepolia, bsc, bscTestnet } from 'wagmi/chains'
import { zetachainMainnet, zetachainTestnet } from '@/lib/walletConfig'
import { useSolanaWallet } from '@/contexts/SolanaWalletContext'
import Image from 'next/image'

interface NetworkSelectorModalProps {
  isOpen: boolean
  onClose: () => void
}

// Define supported networks with icons - Ordered by: ETH, SOL, BSC, ZETA (mainnet first, then testnet)
const NETWORKS = [
  // Ethereum Mainnet
  {
    id: mainnet.id,
    name: 'Ethereum',
    icon: '/icons/ethereum-eth-logo.svg',
    chain: mainnet,
    type: 'evm' as const,
  },
  // Ethereum Testnet (Sepolia)
  {
    id: sepolia.id,
    name: 'Sepolia',
    icon: '/icons/ethereum-eth-logo.svg',
    chain: sepolia,
    type: 'evm' as const,
  },
  // Solana
  {
    id: 'solana' as any,
    name: 'Solana',
    icon: '/icons/solana-sol-logo.svg',
    chain: null,
    type: 'solana' as const,
  },
  // BSC Mainnet
  {
    id: bsc.id,
    name: 'BNB Chain',
    icon: '/icons/bnb-bnb-logo.svg',
    chain: bsc,
    type: 'evm' as const,
  },
  // BSC Testnet
  {
    id: bscTestnet.id,
    name: 'BSC Testnet',
    icon: '/icons/bnb-bnb-logo.svg',
    chain: bscTestnet,
    type: 'evm' as const,
  },
  // ZetaChain Mainnet
  {
    id: zetachainMainnet.id,
    name: 'ZetaChain',
    icon: '/icons/zeta-chain-logo.png',
    chain: zetachainMainnet,
    type: 'evm' as const,
  },
  // ZetaChain Testnet
  {
    id: zetachainTestnet.id,
    name: 'ZetaChain Testnet',
    icon: '/icons/zeta-chain-logo.png',
    chain: zetachainTestnet,
    type: 'evm' as const,
  },
]

export default function NetworkSelectorModal({
  isOpen,
  onClose,
}: NetworkSelectorModalProps) {
  const { isConnected } = useAccount()
  const currentChainId = useChainId()
  const { switchChain, isPending } = useSwitchChain()
  const { disconnect: evmDisconnect } = useDisconnect()
  const { 
    isConnected: solanaConnected, 
    connect: solanaConnect,
    disconnect: solanaDisconnect,
    availableWallets: solanaWallets,
  } = useSolanaWallet()
  
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Instantly scroll to connected network when modal opens
  useEffect(() => {
    if (!isOpen) return
    
    // Small delay to ensure DOM is rendered
    const timer = setTimeout(() => {
      if (!scrollContainerRef.current) return
      
      // Find the connected network button
      const connectedButton = scrollContainerRef.current.querySelector('[data-connected="true"]')
      if (connectedButton) {
        // Instantly scroll to center the connected network
        connectedButton.scrollIntoView({
          behavior: 'auto',
          block: 'center',
        })
      }
    }, 0)
    
    return () => clearTimeout(timer)
  }, [isOpen, currentChainId, solanaConnected, isConnected])

  const handleSwitchNetwork = async (networkId: number | string, networkType: 'evm' | 'solana') => {
    if (!isConnected && !solanaConnected) return
    
    try {
      if (networkType === 'evm' && typeof networkId === 'number') {
        // If Solana is connected, disconnect it first
        if (solanaConnected) {
          solanaDisconnect()
          // Wait for disconnect to complete
          await new Promise(resolve => setTimeout(resolve, 500))
        }
        
        // Switch to EVM chain (or connect if not connected)
        await switchChain({ chainId: networkId })
        
        // Wait a bit for the chain switch to complete before closing modal
        await new Promise(resolve => setTimeout(resolve, 200))
        onClose()
      } else if (networkType === 'solana') {
        // Close modal first to prevent re-render issues
        onClose()
        
        // If EVM is connected, disconnect it first
        if (isConnected) {
          evmDisconnect()
          // Wait for disconnect to complete before connecting Solana
          await new Promise(resolve => setTimeout(resolve, 500))
        }
        
        // Connect to Solana wallet
        if (solanaWallets.length > 0) {
          // Try to connect to the first available wallet (usually Phantom)
          await solanaConnect(solanaWallets[0])
        } else {
          alert('未检测到 Solana 钱包，请安装 Phantom 或其他 Solana 钱包')
        }
      }
    } catch (error) {
      console.error('Failed to switch network:', error)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-[90%] max-w-xs bg-white dark:bg-gray-900 rounded-2xl shadow-xl animate-fly-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            切换网络
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Network List */}
        <div className="px-3 pb-3 rounded-b-2xl overflow-hidden">
          <div ref={scrollContainerRef} className="max-h-80 overflow-y-auto pr-1 pt-2.5 pb-1">
            {NETWORKS.map((network) => {
            // Determine if this network is currently connected
            // Only one type of wallet (EVM or Solana) can be active at a time
            const isCurrentNetwork = network.type === 'evm' 
              ? isConnected && !solanaConnected && currentChainId === network.id
              : network.type === 'solana' && solanaConnected
            
            return (
              <button
                key={network.id}
                data-connected={isCurrentNetwork ? "true" : "false"}
                onClick={() => !isCurrentNetwork && handleSwitchNetwork(network.id, network.type)}
                disabled={isPending || isCurrentNetwork}
                className={`
                  w-full flex items-center justify-between p-3 mb-2 rounded-xl transition-all
                  ${
                    isCurrentNetwork
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500'
                      : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border-2 border-transparent'
                  }
                  ${isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Image 
                      src={network.icon} 
                      alt={network.name}
                      width={32}
                      height={32}
                      className="rounded-full object-contain"
                      style={{ maxWidth: '100%', maxHeight: '100%' }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {network.name}
                  </span>
                </div>
                
                {isCurrentNetwork && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      已连接
                    </span>
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  </div>
                )}
              </button>
            )
          })}
          </div>
        </div>
      </div>
    </div>
  )
}
