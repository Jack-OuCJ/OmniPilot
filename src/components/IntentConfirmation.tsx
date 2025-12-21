/**
 * OmniPilot - Transaction Confirmation Component (New Architecture)
 * Displays transaction details from MCP Server
 */

'use client'

import { MCPTransactionResponse } from '../hooks/useTxExecutor'
import { CheckCircle2, XCircle, ArrowRight, Loader2, Copy, Check } from 'lucide-react'
import { getChainDisplayName } from '../lib/chains'
import { useState } from 'react'

interface IntentConfirmationProps {
  transactionRequest: MCPTransactionResponse
  onConfirm: (tx: MCPTransactionResponse) => void
  onCancel: () => void
  isExecuting?: boolean
}

export default function IntentConfirmation({
  transactionRequest,
  onConfirm,
  onCancel,
  isExecuting = false,
}: IntentConfirmationProps) {
  const { params, meta } = transactionRequest
  const { intent } = meta
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const handleCopy = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(fieldName)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const getActionLabel = (action: string): string => {
    const labels: Record<string, string> = {
      cross_chain_transfer: 'Cross-chain Transfer',
      transfer: 'On-chain Transfer',
    }
    return labels[action] || action
  }

  const getChainName = (chainId: number): string => {
    if (chainId === 7000) return 'ZetaChain'
    if (chainId === 56) return 'BSC'
    return `Chain ${chainId}`
  }

  return (
    <div className="mt-4">
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200/60 shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100/50 border-b border-gray-200/60 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-gray-900">Transaction Details</h4>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Chain Info */}
          {(intent.fromChain || intent.toChain) && (
            <div className="flex items-center gap-3">
              {intent.fromChain && (
                <div className="flex-1 bg-gray-50/80 rounded-lg px-3 py-2 border border-gray-200/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Source Chain</span>
                    <span className="text-sm font-medium text-gray-900">
                      {getChainDisplayName(intent.fromChain)}
                    </span>
                  </div>
                </div>
              )}
              {intent.fromChain && intent.toChain && intent.fromChain !== intent.toChain && (
                <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
              )}
              {intent.toChain && intent.fromChain !== intent.toChain && (
                <div className="flex-1 bg-gray-50/80 rounded-lg px-3 py-2 border border-gray-200/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Target Chain</span>
                    <span className="text-sm font-medium text-gray-900">
                      {getChainDisplayName(intent.toChain)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Token & Amount */}
          <div className="grid grid-cols-2 gap-3">
            {intent.fromToken && (
              <div className="bg-gray-50/80 rounded-lg px-3 py-2 border border-gray-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Token</span>
                  <span className="text-sm font-medium text-gray-900">{intent.fromToken}</span>
                </div>
              </div>
            )}
            {intent.amount && (
              <div className="bg-gray-50/80 rounded-lg px-3 py-2 border border-gray-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Amount</span>
                  <span className="text-sm font-medium text-gray-900">{intent.amount}</span>
                </div>
              </div>
            )}
          </div>

          {/* Recipient */}
          {intent.recipient && (
            <div className="bg-gray-50/80 rounded-lg px-3 py-2 border border-gray-200/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500 flex-shrink-0">Recipient</span>
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-xs font-mono text-gray-900 truncate" title={intent.recipient}>
                    {intent.recipient}
                  </span>
                  <button
                    onClick={() => handleCopy(intent.recipient, 'recipient')}
                    className="flex-shrink-0 p-1 hover:bg-gray-200 rounded transition-colors"
                    title="Copy address"
                  >
                    {copiedField === 'recipient' ? (
                      <Check className="w-3.5 h-3.5 text-green-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-500" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Transaction Data (Advanced) */}
          <details className="bg-gray-50/80 rounded-lg border border-gray-200/60">
            <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-900">
              Advanced Details
            </summary>
            <div className="px-3 pb-2 space-y-2 text-xs">
              {params && 'chainId' in params ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Chain ID:</span>
                    <span className="font-mono text-gray-900">{params.chainId}</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-gray-500 flex-shrink-0">To:</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-gray-900 truncate" title={params.to}>
                        {params.to}
                      </span>
                      {params.to && (
                        <button
                          onClick={() => handleCopy(params.to!, 'to')}
                          className="flex-shrink-0 p-0.5 hover:bg-gray-200 rounded transition-colors"
                          title="Copy address"
                        >
                          {copiedField === 'to' ? (
                            <Check className="w-3 h-3 text-green-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-gray-500" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Value:</span>
                    <span className="font-mono text-gray-900">{params.value ? (BigInt(params.value) / BigInt(10**18)).toString() : '0'}</span>
                  </div>
                  {params.gasLimit && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Gas Limit:</span>
                      <span className="font-mono text-gray-900">{params.gasLimit}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Type:</span>
                    <span className="font-mono text-gray-900">{params?.type || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Recipient:</span>
                    <span className="font-mono text-gray-900">{params?.recipient?.slice(0, 10) || 'N/A'}...</span>
                  </div>
                </>
              )}
            </div>
          </details>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-gray-200/60 px-4 py-3 bg-gray-50/50 flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={isExecuting}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(transactionRequest)}
            disabled={isExecuting}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {isExecuting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
