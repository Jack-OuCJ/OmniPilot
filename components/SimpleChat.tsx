/**
 * OmniPilot - Chat Component with RainbowKit
 * Supports ZETA Transfer and ZetaChain to BSC cross-chain
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, Bot, User, ExternalLink, Copy, CheckCircle } from 'lucide-react'
import { parseIntent } from '../lib/llm'
import IntentConfirmation from './IntentConfirmation'
import { Intent } from '../types/intent'
import { executeIntent } from '../lib/blockchain'
import { useAccount, useWalletClient, useSwitchChain } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { CHAIN_CONFIGS } from '../lib/chains'
import { Chain } from '../types/intent'
import { zetachain, bsc } from '../lib/rainbowKitConfig'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  intent?: Intent
  txHash?: string
  error?: string
}

export default function SimpleChat() {
  const { address, isConnected, chain } = useAccount()
  const { data: walletClient } = useWalletClient()
  const { switchChain } = useSwitchChain()
  
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isExecuting, setIsExecuting] = useState(false)
  const [pendingIntent, setPendingIntent] = useState<Intent | null>(null)
  const [executionStatus, setExecutionStatus] = useState<'idle' | 'waiting-wallet' | 'success' | 'error'>('idle')
  const [executionError, setExecutionError] = useState<string | undefined>()
  const [copied, setCopied] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Get current chain as Chain type
  const getCurrentChain = (): Chain | null => {
    if (!chain) return null
    if (chain.id === zetachain.id) return 'zetachain'
    if (chain.id === bsc.id) return 'bsc'
    return null
  }

  const currentChain = getCurrentChain()

  // Copy address to clipboard
  const handleCopyAddress = async () => {
    if (address) {
      try {
        await navigator.clipboard.writeText(address)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        console.error('Copy failed:', error)
      }
    }
  }

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  const addMessage = (message: Omit<Message, 'id' | 'timestamp'>): Message => {
    const newMessage: Message = {
      ...message,
      id: 'msg-' + Date.now(),
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, newMessage])
    return newMessage
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userInput = input.trim()
    setInput('')
    setIsLoading(true)

    // Add user message
    addMessage({
      role: 'user',
      content: userInput,
    })

    // Check wallet connection
    if (!isConnected || !walletClient) {
      addMessage({
        role: 'assistant',
        content: '❌ Please connect your wallet first',
        error: 'Wallet not connected',
      })
      setIsLoading(false)
      return
    }

    // Parse intent using LLM
    try {
      const intent = await parseIntent(userInput, currentChain || undefined)
      
      // Add assistant message
      addMessage({
        role: 'assistant',
        content: `Intent identified: ${intent.action}. Please confirm the operation.`,
        intent,
      })
      
      setPendingIntent(intent)
      setExecutionStatus('idle')
      setExecutionError(undefined)
      setIsExecuting(false)
    } catch (error: any) {
      console.error('Intent parsing failed:', error)
      addMessage({
        role: 'assistant',
        content: `❌ ${error.message || 'Intent parsing failed'}`,
        error: error.message || 'Unknown error',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmIntent = async (intent: Intent) => {
    if (!walletClient) {
      addMessage({
        role: 'assistant',
        content: '❌ Wallet not connected',
        error: 'Wallet not connected',
      })
      setPendingIntent(null)
      return
    }

    setPendingIntent(null)
    setIsExecuting(true)
    setExecutionStatus('idle')
    setExecutionError(undefined)
    
    addMessage({
      role: 'assistant',
      content: '✅ Confirmed, executing...',
    })
    
    try {
      const txHash = await executeIntent(intent, walletClient, switchChain)
      
      setExecutionStatus('success')
      
      // Get target chain explorer URL
      const targetChain = intent.toChain || intent.fromChain
      const explorerUrl = targetChain 
        ? `${CHAIN_CONFIGS[targetChain].blockExplorerUrls[0]}/tx/${txHash}`
        : `https://zetascan.com/tx/${txHash}`
      
      const isCrossChain = intent.action === 'cross_chain_transfer'
      const successContent = isCrossChain
        ? `✅ Cross-chain transfer successful!\n\nStep 1 (source chain lock) completed.\nStep 2 (target chain mint) will be automatically executed by ZetaChain validators, usually takes a few minutes.\n\nTx Hash: ${txHash.slice(0, 10)}...${txHash.slice(-8)}`
        : `✅ Transfer successful!\n\nTx Hash: ${txHash.slice(0, 10)}...${txHash.slice(-8)}`
      
      addMessage({
        role: 'assistant',
        content: successContent,
        txHash,
      })
      
      // Close modal after 3 seconds
      setTimeout(() => {
        setIsExecuting(false)
        setPendingIntent(null)
      }, 3000)
    } catch (error: any) {
      console.error('On-chain operation failed:', error)
      setExecutionStatus('error')
      setExecutionError(error.message)
      
      addMessage({
        role: 'assistant',
        content: `❌ Operation failed: ${error.message || 'Unknown error'}`,
        error: error.message || 'Unknown error',
      })
    } finally {
      setIsExecuting(false)
    }
  }

  const handleCancelIntent = () => {
    setPendingIntent(null)
    setExecutionStatus('idle')
    setExecutionError(undefined)
    setIsExecuting(false)
    addMessage({
      role: 'assistant',
      content: '❌ Operation cancelled',
    })
  }

  return (
    <>
      <div className="flex-1 flex flex-col h-full bg-white overflow-hidden">
        {/* Wallet connection status bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isConnected && address ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-900">Connected</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-gray-700">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </span>
                  <button
                    onClick={handleCopyAddress}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                    title="Copy address"
                  >
                    {copied ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                </div>
                {currentChain && (
                  <div className="text-xs text-gray-500">
                    Network: {CHAIN_CONFIGS[currentChain].chainName}
                  </div>
                )}
                <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
              </>
            ) : (
              <ConnectButton />
            )}
          </div>
        </div>

        {/* Chat messages area */}
        <div className="overflow-y-auto p-4 space-y-4 bg-gray-50 flex-1">
          {/* Welcome message */}
          {messages.length === 0 && (
            <div className="flex items-start gap-2.5">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Bot className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                  <p className="text-gray-800">
                    Hello! I'm OmniPilot AI Assistant.
                    <br />
                    I can help you:
                    <br />
                    • Transfer ZETA on ZetaChain
                    <br />
                    • Cross-chain transfer ZETA from ZetaChain to BSC
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Message list */}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start gap-2.5 ${
                message.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              {message.role === 'user' ? (
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              ) : (
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-blue-600" />
                </div>
              )}
              <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                <div
                  className={`inline-block px-4 py-2.5 max-w-[75%] rounded-lg ${
                    message.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-800 border border-gray-200'
                  }`}
                >
                  <div className="whitespace-pre-wrap break-words">
                    <p>{message.content}</p>
                  </div>
                  {message.txHash && (
                    <div className="mt-2">
                      <a
                        href={`https://zetascan.com/tx/${message.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs underline flex items-center gap-1 text-blue-600"
                      >
                        View Transaction
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading state */}
          {isLoading && (
            <div className="flex items-start gap-2.5">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Bot className="w-6 h-6 text-blue-600" />
              </div>
              <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="p-3 bg-gray-50 border-t border-gray-200">
          {!isConnected ? (
            <div className="text-center py-2">
              <p className="text-sm text-gray-500 mb-2">Please connect your wallet first</p>
              <ConnectButton />
            </div>
          ) : (
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder="Enter your request, e.g.: Transfer 0.1 ZETA to 0x..."
                disabled={isLoading || isExecuting}
                rows={1}
                className="flex-1 resize-none outline-none text-gray-800 placeholder-gray-400 text-sm bg-white border border-gray-300 rounded-lg px-4 py-2 disabled:opacity-60"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || isExecuting || !input.trim()}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Intent confirmation modal */}
      {pendingIntent && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 border-2 border-gray-200 shadow-2xl">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Confirm Operation</h3>
            <IntentConfirmation
              intent={pendingIntent}
              onConfirm={handleConfirmIntent}
              onCancel={handleCancelIntent}
              isExecuting={isExecuting}
              executionStatus={executionStatus}
              errorMessage={executionError}
            />
          </div>
        </div>
      )}
    </>
  )
}
