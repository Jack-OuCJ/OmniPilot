/**
 * Wagmi Multi-Chain Configuration (EVM only)
 * Supports ETH, BSC, ZETA with mainnet/testnet switching
 * 
 * Note: This config only handles EVM-compatible chains
 * - Supported: ETH, BSC, ZETA
 * - Solana support is handled separately via Wallet Standard
 */

'use client'

import { http, createConfig } from 'wagmi'
import { mainnet, sepolia, bsc, bscTestnet } from 'wagmi/chains'
import { defineChain, Chain as ViemChain } from 'viem'
import { injected, walletConnect } from 'wagmi/connectors'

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
 * Wagmi configuration with multi-chain EVM support
 */
export const wagmiConfig = createConfig({
  chains: getChains(),
  connectors: [
    injected(), // MetaMask, Coinbase Wallet, etc.
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
    }),
  ],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
    [bsc.id]: http(),
    [bscTestnet.id]: http(),
    [zetachainMainnet.id]: http(),
    [zetachainTestnet.id]: http(),
  },
  ssr: true,
})
