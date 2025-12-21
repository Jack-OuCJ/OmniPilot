/**
 * OmniPilot - Blockchain operations with wagmi
 * Note: Cross-chain transfers are now handled by MCP server
 */

import { Intent, Chain } from '../types/intent'
import type { WalletClient } from 'viem'
import { parseEther, isAddress, createPublicClient, http } from 'viem'
import { zetachain } from './walletConfig'

/**
 * Execute on-chain operations
 * Note: All blockchain operations are now handled by MCP server
 * This file is kept for backward compatibility but may be deprecated
 */
export async function executeIntent(
  intent: Intent,
  walletClient: WalletClient,
  switchChain?: any
): Promise<string> {
  console.log('Executing intent:', intent)

  // All operations should be handled by MCP server now
  throw new Error('All blockchain operations are now handled by MCP server. This function should not be called directly.')
}


