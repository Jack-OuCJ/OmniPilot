/**
 * RainbowKit Multi-Chain Configuration
 * Supports ETH, BSC, ZETA with mainnet/testnet switching
 * 
 * Note: RainbowKit only supports EVM-compatible chains
 * - Supported: ETH, BSC, ZETA
 * - Not supported: Solana, Bitcoin (non-EVM chains)
 */

'use client'

import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { mainnet, sepolia, bsc, bscTestnet } from 'wagmi/chains'
import { defineChain, Chain as ViemChain } from 'viem'

// Get network environment from env
const isMainnet = process.env.NEXT_PUBLIC_NETWORK_ENV === 'mainnet'

/**
 * ZetaChain Mainnet configuration
 */
export const zetachainMainnet = defineChain({
  id: 7000,
  name: 'ZetaChain Mainnet',
  nativeCurrency: {
    name: 'ZETA',
    symbol: 'ZETA',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://zetachain-evm.blockpi.network/v1/rpc/public'],
    },
  },
  blockExplorers: {
    default: {
      name: 'ZetaScan',
      url: 'https://zetascan.com',
    },
  },
  testnet: false,
})

/**
 * ZetaChain Testnet configuration
 */
export const zetachainTestnet = defineChain({
  id: 7001,
  name: 'ZetaChain Athens Testnet',
  nativeCurrency: {
    name: 'ZETA',
    symbol: 'ZETA',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://zetachain-athens-evm.blockpi.network/v1/rpc/public'],
    },
  },
  blockExplorers: {
    default: {
      name: 'ZetaScan Testnet',
      url: 'https://athens.explorer.zetachain.com',
    },
  },
  testnet: true,
})

/**
 * Export active ZetaChain configuration
 */
export const zetachain = isMainnet ? zetachainMainnet : zetachainTestnet

/**
 * Get chains based on network environment
 * Mainnet: ETH, BSC, ZetaChain
 * Testnet: Sepolia, BSC Testnet, ZetaChain Athens
 */
export const getChains = (): readonly [ViemChain, ...ViemChain[]] => {
  if (isMainnet) {
    // Mainnet configuration
    return [mainnet, bsc, zetachainMainnet]
  } else {
    // Testnet configuration
    return [sepolia, bscTestnet, zetachainTestnet]
  }
}

/**
 * RainbowKit configuration with multi-chain support
 */
const config = getDefaultConfig({
  appName: 'OmniPilot',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: getChains(),
  ssr: true,
})

export default config
