/**
 * OmniPilot - Chat Component (New Architecture)
 * Uses MCP Server for intent parsing and transaction building
 * Supports both EVM and Solana chains
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, Bot, User, ExternalLink } from 'lucide-react'
import IntentConfirmation from './IntentConfirmation'
import { useUnifiedWallet } from '@/hooks/useUnifiedWallet'
import { useTxExecutor, MCPTransactionResponse } from '../hooks/useTxExecutor'
import { CHAIN_CONFIGS, getExplorerTxUrl } from '../lib/chains'
import { zetachainMainnet, zetachainTestnet } from '@/lib/walletConfig'
import { Chain } from '../types/intent'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  txHash?: string
  chain?: Chain
  error?: string
}

export default function SimpleChat() {
  const { address, isConnected, chainType, evmChainId, displayChain } = useUnifiedWallet()
  const { executeTransaction, isExecuting } = useTxExecutor()
  
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [pendingTx, setPendingTx] = useState<MCPTransactionResponse | null>(null)
  const [isComposing, setIsComposing] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Get current chain as Chain type (for EVM chains)
  const getCurrentChain = (): Chain | null => {
    if (chainType === 'solana') return 'solana'
    if (chainType !== 'evm' || !evmChainId) return null
    
    // Map chain ID to Chain type
    switch (evmChainId) {
      case 1: return 'ethereum'
      case 11155111: return 'sepolia'
      case 56: return 'bsc'
      case 97: return 'bsc-testnet'
      case 137: return 'polygon'
      case 42161: return 'arbitrum'
      case 10: return 'optimism'
      case 43114: return 'avalanche'
      case 8453: return 'base'
      case 7000: return 'zetachain'
      case 7001: return 'zetachain-testnet'
      default: return null
    }
  }

  const currentChain = getCurrentChain()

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

    // Create new AbortController for this request
    abortControllerRef.current = new AbortController()

    // Add user message
    addMessage({
      role: 'user',
      content: userInput,
    })

    // Check wallet connection
    if (!isConnected) {
      addMessage({
        role: 'assistant',
        content: '❌ Please connect your wallet first',
        error: 'Wallet not connected',
      })
      setIsLoading(false)
      return
    }

    // Call MCP Server via Next.js API with conversation history
    try {
      // Convert messages to OpenAI format for LLM
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))

      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          userInput, 
          currentChain,
          currentWalletAddress: address, // Pass current wallet address
          conversationHistory // Add conversation history
        }),
        signal: abortControllerRef.current.signal, // Add abort signal
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || `API request failed: ${response.status}`)
      }

      const result = await response.json()
      
      // Handle different response types
      if (result.type === 'question') {
        // LLM is asking for more information
        addMessage({
          role: 'assistant',
          content: result.content,
        })
        setIsLoading(false)
        return
      }
      
      // It's a transaction request
      const transactionRequest: MCPTransactionResponse = result
      
      // Add assistant message
      addMessage({
        role: 'assistant',
        content: `Transaction ready: ${transactionRequest.meta.description}\n\nPlease confirm the operation.`,
      })
      
      setPendingTx(transactionRequest)

    } catch (error: any) {
      // Handle abort error separately
      if (error.name === 'AbortError') {
        addMessage({
          role: 'assistant',
          content: '⏹️ Generation stopped by user',
        })
      } else {
        console.error('Failed to prepare transaction:', error)
        addMessage({
          role: 'assistant',
          content: `❌ ${error.message || 'Failed to prepare transaction'}`,
          error: error.message || 'Unknown error',
        })
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setIsLoading(false)
    }
  }

  const handleConfirmTx = async (tx: MCPTransactionResponse) => {
    setPendingTx(null)
    
    addMessage({
      role: 'assistant',
      content: '✅ Confirmed, signing transaction...',
    })
    
    const result = await executeTransaction(tx)
    
    if (result.success && result.txHash) {
      const intent = tx.meta.intent
      const isCrossChain = intent.action === 'cross_chain_transfer'
      const txChain = intent.fromChain || getCurrentChain()
      
      const successContent = isCrossChain
        ? `✅ Cross-chain transfer successful!\n\nStep 1 (source chain lock) completed.\nStep 2 (target chain mint) will be automatically executed by ZetaChain validators, usually takes a few minutes.\n\nTx Hash: ${result.txHash}`
        : `✅ Transfer successful!\n\nTx Hash: ${result.txHash}`
      
      addMessage({
        role: 'assistant',
        content: successContent,
        txHash: result.txHash,
        chain: txChain,
      })
    } else {
      addMessage({
        role: 'assistant',
        content: `❌ Transaction failed: ${result.error || 'Unknown error'}`,
        error: result.error || 'Unknown error',
      })
    }
  }

  const handleCancelTx = () => {
    setPendingTx(null)
    addMessage({
      role: 'assistant',
      content: '❌ Transaction cancelled',
    })
  }

  return (
    <>
      <div className="flex flex-col h-full bg-gray-50">
        {/* Chat messages area - with padding at bottom for fixed input */}
        <div className="flex-1 overflow-y-auto px-4 py-6 pb-40">
          <div className="max-w-4xl mx-auto space-y-4">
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
                      I can help you with:
                      <br />
                      • Transfer native tokens (ETH, BNB, SOL, ZETA) & ERC20/SPL tokens
                      <br />
                      • Cross-chain transfers (EVM ↔ ZetaChain, EVM → Solana)
                      <br />
                      • DeFi interactions with AAVE protocol (deposit & withdraw)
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
                  {message.txHash && message.chain && (
                    <div className="mt-2">
                      <a
                        href={getExplorerTxUrl(message.chain, message.txHash)}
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
        </div>

        {/* Stop generation button - floats above input area */}
        {isLoading && (
          <div className="fixed bottom-36 left-0 right-0 flex justify-center z-10">
            <button
              onClick={handleStopGeneration}
              className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-300 rounded-full text-sm text-gray-700 transition-all shadow-md"
            >
              <div className="w-4 h-4 bg-gray-800 rounded-sm"></div>
              Stop Generation
            </button>
          </div>
        )}

        {/* Fixed input area at bottom */}
        <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 shadow-lg bg-gray-50">
          <div className="max-w-4xl mx-auto p-4">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onCompositionStart={() => setIsComposing(true)}
                onCompositionEnd={() => setIsComposing(false)}
                onKeyDown={(e) => {
                  // Only send on Enter if not composing (IME not active)
                  if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder="Enter your request, e.g.: Transfer 100 USDT to 0x... or Deposit 0.1 ETH to AAVE"
                disabled={isLoading || isExecuting || !isConnected}
                rows={3}
                dir="ltr"
                className="w-full resize-none outline-none text-gray-800 placeholder-gray-400 text-base text-left bg-transparent border border-gray-300 rounded-2xl px-4 py-3 pr-14 disabled:opacity-60 focus:border-gray-400 transition-colors"
                style={{ maxHeight: '200px', textAlign: 'left' }}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || isExecuting || !input.trim() || !isConnected}
                className="absolute bottom-2 right-2 w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full transition-all flex items-center justify-center flex-shrink-0 shadow-sm hover:shadow-md"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction confirmation modal */}
      {pendingTx && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 border-2 border-gray-200 shadow-2xl">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Confirm Transaction</h3>
            <IntentConfirmation
              transactionRequest={pendingTx}
              onConfirm={handleConfirmTx}
              onCancel={handleCancelTx}
              isExecuting={isExecuting}
            />
          </div>
        </div>
      )}
    </>
  )
}
