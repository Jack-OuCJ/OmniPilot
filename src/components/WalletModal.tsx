/**
 * Wallet Connection Modal
 * Displays wallet selection and connection status
 */

'use client'

import { X } from 'lucide-react'

interface WalletModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectWallet: (walletType: 'metamask') => void
  isConnecting: boolean
}

export default function WalletModal({ 
  isOpen, 
  onClose, 
  onSelectWallet,
  isConnecting 
}: WalletModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl w-full shadow-2xl overflow-hidden border border-gray-200/50 dark:border-gray-700/50" style={{ maxWidth: '380px' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">
            Connect Wallet
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 group"
          >
            <X className="w-4 h-4 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors" />
          </button>
        </div>

        {/* Wallet Options */}
        <div className="p-6">
          {/* MetaMask - Only option */}
          <button
            onClick={() => onSelectWallet('metamask')}
            disabled={isConnecting}
            className="w-full group relative"
          >
            {/* Hover gradient effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/5 to-orange-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
            
            <div className="relative flex items-center justify-between p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 group-hover:border-orange-400 dark:group-hover:border-orange-500 transition-all duration-200 bg-white dark:bg-gray-800 group-hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed">
              <div className="flex items-center gap-4">
                <div className="relative flex-shrink-0">
                  {/* Glow effect */}
                  <div className="absolute inset-0 bg-orange-400 rounded-xl blur-md opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
                  <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-200">
                    <svg viewBox="0 0 40 40" className="w-8 h-8">
                      <path
                        d="M36.5 4.5l-14 10.5 2.6-6.2 11.4-4.3z"
                        fill="#E2761B"
                        stroke="#E2761B"
                      />
                      <path
                        d="M3.5 4.5l13.9 10.6-2.5-6.3L3.5 4.5z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                      <path
                        d="M31 25.5l-3.7 5.7 8 2.2 2.3-7.8-6.6-.1z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                      <path
                        d="M2.4 25.6l2.3 7.8 7.9-2.2-3.6-5.7-6.6.1z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                      <path
                        d="M12.2 17.5l-2.2 3.4 7.9.4-.3-8.5-5.4 4.7z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                      <path
                        d="M27.8 17.5l-5.5-4.8-.2 8.6 7.9-.4-2.2-3.4z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                      <path
                        d="M12.6 31.2l4.7-2.3-4-3.2-.7 5.5z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                      <path
                        d="M22.7 28.9l4.7 2.3-.7-5.5-4 3.2z"
                        fill="#E4761B"
                        stroke="#E4761B"
                      />
                    </svg>
                  </div>
                </div>
                <span className="text-base font-semibold text-gray-900 dark:text-white flex-shrink-0">
                  MetaMask
                </span>
              </div>
              <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-md border border-emerald-200 dark:border-emerald-800 flex-shrink-0 ml-2">
                INSTALLED
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
