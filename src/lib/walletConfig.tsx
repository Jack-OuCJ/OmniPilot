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
import { ZETACHAIN_RPC, BLOCK_EXPLORERS } from './rpcConfig'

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
      http: [ZETACHAIN_RPC.mainnet],
    },
  },
  blockExplorers: {
    default: {
      name: 'ZetaScan',
      url: BLOCK_EXPLORERS.zetachain.mainnet,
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
      http: [ZETACHAIN_RPC.testnet],
    },
  },
  blockExplorers: {
    default: {
      name: 'ZetaScan Testnet',
      url: BLOCK_EXPLORERS.zetachain.testnet,
    },
  },
  testnet: true,
})

/**
 * Export both ZetaChain configurations for direct access
 */
export const zetachain = zetachainMainnet // Default to mainnet, but both are available

/**
 * Get chains based on network environment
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
 * All supported chains - includes both mainnet and testnet
 */
export const allChains = [mainnet, sepolia, bsc, bscTestnet, zetachainMainnet, zetachainTestnet] as const

/**
 * Wagmi configuration with multi-chain EVM support
 * Supports all chains (mainnet and testnet)
 */
export const wagmiConfig = createConfig({
  chains: allChains,
  connectors: [
    injected(), // MetaMask, Coinbase Wallet, etc.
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
