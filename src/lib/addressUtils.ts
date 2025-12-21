/**
 * Address validation and format detection utilities
 */

import { isAddress } from 'viem'

export enum AddressFormat {
  EVM = 'EVM',
  SOLANA = 'SOLANA',
  INVALID = 'INVALID'
}

/**
 * Detect the format of a blockchain address
 */
export function detectAddressFormat(address: string): AddressFormat {
  // Check EVM format (0x followed by 40 hex characters)
  if (isAddress(address)) {
    return AddressFormat.EVM
  }
  
  // Check Solana format (base58, typically 32-44 characters)
  // Solana addresses use base58 alphabet: 123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz
  const solanaRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
  if (solanaRegex.test(address)) {
    return AddressFormat.SOLANA
  }
  
  return AddressFormat.INVALID
}

/**
 * Validate if an address matches the expected chain type
 */
export function validateAddressForChain(address: string, chain: string): {
  valid: boolean
  expectedFormat?: AddressFormat
  actualFormat?: AddressFormat
  message?: string
} {
  const detectedFormat = detectAddressFormat(address)
  
  // Define which chains require which address formats
  const evmChains = [
    'ethereum', 'sepolia', 'bsc', 'bsc-testnet', 'polygon', 
    'arbitrum', 'optimism', 'avalanche', 'base', 
    'zetachain', 'zetachain-testnet'
  ]
  
  const solanaChains = ['solana']
  
  // Normalize chain name
  const normalizedChain = chain.toLowerCase()
  
  // Check if it's an EVM chain
  if (evmChains.includes(normalizedChain)) {
    if (detectedFormat === AddressFormat.EVM) {
      return { valid: true }
    }
    return {
      valid: false,
      expectedFormat: AddressFormat.EVM,
      actualFormat: detectedFormat,
      message: `${chain} requires an EVM address (starting with 0x), but received ${detectedFormat === AddressFormat.SOLANA ? 'a Solana address' : 'an invalid address'}`
    }
  }
  
  // Check if it's a Solana chain
  if (solanaChains.includes(normalizedChain)) {
    if (detectedFormat === AddressFormat.SOLANA) {
      return { valid: true }
    }
    return {
      valid: false,
      expectedFormat: AddressFormat.SOLANA,
      actualFormat: detectedFormat,
      message: `${chain} requires a Solana address (base58 format), but received ${detectedFormat === AddressFormat.EVM ? 'an EVM address' : 'an invalid address'}`
    }
  }
  
  // Unknown chain
  return {
    valid: false,
    message: `Unknown chain: ${chain}`
  }
}

/**
 * Get user-friendly error message for address format mismatch
 */
export function getAddressFormatErrorMessage(
  address: string,
  chain: string
): string | null {
  const validation = validateAddressForChain(address, chain)
  
  if (validation.valid) {
    return null
  }
  
  const chainName = chain.charAt(0).toUpperCase() + chain.slice(1)
  
  if (validation.expectedFormat === AddressFormat.EVM && validation.actualFormat === AddressFormat.SOLANA) {
    return `❌ Address format mismatch!\n\nYou provided a Solana address, but ${chainName} requires an EVM address (starting with 0x).\n\nPlease provide your ${chainName} EVM address.`
  }
  
  if (validation.expectedFormat === AddressFormat.SOLANA && validation.actualFormat === AddressFormat.EVM) {
    return `❌ Address format mismatch!\n\nYou provided an EVM address, but ${chainName} requires a Solana address (base58 format).\n\nPlease provide your ${chainName} Solana address.`
  }
  
  return validation.message || `Invalid address format for ${chainName}`
}
