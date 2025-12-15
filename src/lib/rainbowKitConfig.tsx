/**
 * RainbowKit Configuration
 * Supports ZetaChain and BSC chains
 */

'use client'

import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { defineChain } from 'viem'

/**
 * ZetaChain Mainnet configuration
 */
export const zetachain = defineChain({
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
})

/**
 * BSC (BNB Smart Chain) configuration
 */
export const bsc = defineChain({
  id: 56,
  name: 'BNB Smart Chain',
  nativeCurrency: {
    name: 'BNB',
    symbol: 'BNB',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://bsc-dataseed.binance.org'],
    },
  },
  blockExplorers: {
    default: {
      name: 'BscScan',
      url: 'https://bscscan.com',
    },
  },
})

/**
 * RainbowKit configuration with ZetaChain and BSC
 */
const config = getDefaultConfig({
  appName: 'OmniPilot',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: [zetachain, bsc],
  ssr: true,
})

export default config
