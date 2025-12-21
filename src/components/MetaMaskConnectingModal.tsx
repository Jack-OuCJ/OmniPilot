/**
 * MetaMask Connecting Modal
 * Shows connecting status with animated spinner
 */

'use client'

import { X, RotateCw } from 'lucide-react'

interface MetaMaskConnectingModalProps {
  isOpen: boolean
  onClose: () => void
  onRetry: () => void
}

export default function MetaMaskConnectingModal({ 
  isOpen, 
  onClose,
  onRetry 
}: MetaMaskConnectingModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl w-full shadow-2xl overflow-hidden border border-gray-200/50 dark:border-gray-700/50" style={{ maxWidth: '340px' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 group"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors">
              <path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">
            MetaMask
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 group"
          >
            <X className="w-4 h-4 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 flex flex-col items-center">
          {/* MetaMask Icon with Animated Border */}
          <div className="relative mb-6">
            {/* Animated spinning border with glow */}
            <div className="absolute inset-0 rounded-full">
              <svg className="w-24 h-24 animate-spin-slow" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                    <stop offset="25%" stopColor="#8b5cf6" stopOpacity="1" />
                    <stop offset="50%" stopColor="#ec4899" stopOpacity="1" />
                    <stop offset="75%" stopColor="#8b5cf6" stopOpacity="1" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="60 280"
                  filter="url(#glow)"
                />
              </svg>
            </div>
            
            {/* MetaMask Icon */}
            <div className="relative w-24 h-24 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 flex items-center justify-center shadow-xl">
                <svg viewBox="0 0 40 40" className="w-11 h-11">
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
          </div>

          {/* Text */}
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Continue in MetaMask
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-center text-sm mb-6 leading-relaxed">
            Accept connection request in the wallet
          </p>

          {/* Retry Button */}
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white transition-all duration-200 text-sm font-semibold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105"
          >
            <RotateCw className="w-4 h-4" />
            Try again
          </button>
        </div>
      </div>
    </div>
  )
}
