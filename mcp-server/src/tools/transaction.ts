/**
 * MCP Server - Transaction builder tool
 * Builds unsigned transaction data based on intent
 */

import { ethers } from 'ethers'
import { Intent, UnsignedTransaction, TransactionRequest } from '../types'
import { ErrorCode, MCPError } from '../types/errors'
import { CHAIN_CONFIGS, ZETACHAIN_GATEWAY, GATEWAY_ABI } from '../config/chains'

export async function buildTransaction(intent: Intent): Promise<TransactionRequest> {
  console.log('🔨 Building transaction from intent:', intent)

  // Validate required fields
  if (!intent.amount) {
    throw new MCPError(
      ErrorCode.TX_INVALID_AMOUNT,
      'Missing amount in intent'
    )
  }

  if (!intent.recipient) {
    throw new MCPError(
      ErrorCode.INTENT_MISSING_PARAMS,
      'Missing recipient address in intent'
    )
  }

  // Validate recipient address
  if (!ethers.isAddress(intent.recipient)) {
    throw new MCPError(
      ErrorCode.TX_INVALID_ADDRESS,
      `Invalid recipient address: ${intent.recipient}`
    )
  }

  // Validate amount
  const amount = parseFloat(intent.amount)
  if (isNaN(amount) || amount <= 0) {
    throw new MCPError(
      ErrorCode.TX_INVALID_AMOUNT,
      `Invalid amount: ${intent.amount}`
    )
  }

  try {
    if (intent.action === 'transfer') {
      return await buildTransferTransaction(intent)
    } else if (intent.action === 'cross_chain_transfer') {
      return await buildCrossChainTransaction(intent)
    } else {
      throw new MCPError(
        ErrorCode.INTENT_UNSUPPORTED_ACTION,
        `Unsupported action: ${intent.action}`
      )
    }
  } catch (error: any) {
    if (error instanceof MCPError) {
      throw error
    }
    
    throw new MCPError(
      ErrorCode.TX_BUILD_FAILED,
      `Failed to build transaction: ${error.message}`,
      error
    )
  }
}

/**
 * Build on-chain transfer transaction (ZETA transfer on ZetaChain)
 */
async function buildTransferTransaction(intent: Intent): Promise<TransactionRequest> {
  console.log('Building on-chain transfer transaction')

  // Validate chains
  if (intent.fromChain !== 'zetachain' || intent.toChain !== 'zetachain') {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      'Transfer action requires both fromChain and toChain to be zetachain'
    )
  }

  const chainConfig = CHAIN_CONFIGS['zetachain']
  const amountWei = ethers.parseEther(intent.amount!)

  const unsignedTx: UnsignedTransaction = {
    chainId: chainConfig.chainId,
    to: intent.recipient!,
    data: '0x', // Native token transfer has no data
    value: amountWei.toString(),
    gasLimit: '21000', // Standard gas limit for native transfer
  }

  return {
    action: 'SIGN_REQUEST',
    payload: unsignedTx,
    meta: {
      description: `Transfer ${intent.amount} ZETA on ZetaChain to ${intent.recipient}`,
      intent,
    },
  }
}

/**
 * Build cross-chain transfer transaction (ZetaChain -> BSC)
 */
async function buildCrossChainTransaction(intent: Intent): Promise<TransactionRequest> {
  console.log('Building cross-chain transfer transaction')

  // Validate chains
  if (intent.fromChain !== 'zetachain' || intent.toChain !== 'bsc') {
    throw new MCPError(
      ErrorCode.TX_INVALID_CHAIN,
      'Cross-chain transfer only supports zetachain -> bsc'
    )
  }

  // Validate minimum amount for cross-chain (0.23 ZETA minimum due to BSC fees)
  const amount = parseFloat(intent.amount!)
  if (amount < 0.23) {
    throw new MCPError(
      ErrorCode.TX_INVALID_AMOUNT,
      'Cross-chain amount too small. Minimum: 0.23 ZETA (BSC network fee ~0.22 ZETA)'
    )
  }

  const chainConfig = CHAIN_CONFIGS['zetachain']
  const bscChainId = CHAIN_CONFIGS['bsc'].chainId
  const amountWei = ethers.parseEther(intent.amount!)

  // Build Gateway sendZeta call
  const gatewayInterface = new ethers.Interface(GATEWAY_ABI)
  
  // Encode recipient address as bytes (lowercase for consistency)
  const receiverBytes = intent.recipient!.toLowerCase()
  
  // Gateway parameters
  const destinationChainId = BigInt(bscChainId)
  const destinationGasLimit = BigInt(90000) // Gas limit on BSC

  const calldata = gatewayInterface.encodeFunctionData('sendZeta', [
    destinationChainId,
    receiverBytes,
    destinationGasLimit,
  ])

  const unsignedTx: UnsignedTransaction = {
    chainId: chainConfig.chainId,
    to: ZETACHAIN_GATEWAY,
    data: calldata,
    value: amountWei.toString(),
    gasLimit: '200000', // Estimated gas limit for Gateway call
  }

  return {
    action: 'SIGN_REQUEST',
    payload: unsignedTx,
    meta: {
      description: `Cross-chain transfer ${intent.amount} ZETA from ZetaChain to BSC (${intent.recipient})`,
      intent,
    },
  }
}
