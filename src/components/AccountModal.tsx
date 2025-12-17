/**
 * Account Modal Component
 * Shows wallet details with avatar, address, balance, copy and disconnect buttons
 * Slide-up animation from bottom
 */

'use client'

import { useState } from 'react'
import { Copy, LogOut, X } from 'lucide-react'

interface AccountModalProps {
  isOpen: boolean
  onClose: () => void
  address: string
  balance: string
  chainName: string
  onDisconnect: () => void
}

export default function AccountModal({
  isOpen,
  onClose,
  address,
  balance,
  chainName,
  onDisconnect,
}: AccountModalProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDisconnect = () => {
    onDisconnect()
    onClose()
  }

  if (!isOpen) return null

  // Format address for display
  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-[90%] max-w-xs bg-white dark:bg-gray-900 rounded-2xl shadow-xl animate-fly-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-5 py-6">
          {/* Avatar & Address */}
          <div className="flex flex-col items-center mb-5">
            {/* Avatar - Globe Icon */}
            <div className="w-16 h-16 mb-3 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
              <div className="text-3xl">🌍</div>
            </div>

            {/* Address */}
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-0.5">
              {shortAddress}
            </h3>

            {/* Balance */}
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {balance}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Copy Address */}
            <button
              onClick={handleCopy}
              className="flex flex-col items-center justify-center p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors"
            >
              <Copy className="w-4 h-4 mb-1.5 text-gray-700 dark:text-gray-300" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {copied ? '已复制!' : '复制地址'}
              </span>
            </button>

            {/* Disconnect */}
            <button
              onClick={handleDisconnect}
              className="flex flex-col items-center justify-center p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4 mb-1.5 text-red-600 dark:text-red-500" />
              <span className="text-xs font-medium text-red-600 dark:text-red-500">
                断开连接
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
