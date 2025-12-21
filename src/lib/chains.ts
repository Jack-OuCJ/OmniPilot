/**
 * Multi-Chain Configuration
 * Supports ETH, BSC, ZETA with all networks available
 * 
 * Note: Only EVM-compatible chains are supported
 */

import { Chain } from '../types/intent'
import { 
  ETHEREUM_RPC, 
  BSC_RPC, 
  POLYGON_RPC,
  ARBITRUM_RPC,
  OPTIMISM_RPC,
  AVALANCHE_RPC,
  BASE_RPC,
  ZETACHAIN_RPC, 
  SOLANA_RPC, 
  BLOCK_EXPLORERS 
} from './rpcConfig'

export interface ChainConfig {
  chainId: string
  chainName: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
  rpcUrls: string[]
  blockExplorerUrls: string[]
}

/**
 * All Chain Configurations
 * Each chain (including mainnet/testnet variants) has its own key
 */
export const ALL_CHAIN_CONFIGS: Record<Chain, ChainConfig> = {
  ethereum: {
    chainId: '0x1', // 1
    chainName: 'Ethereum Mainnet',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: [ETHEREUM_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.ethereum.mainnet],
  },
  sepolia: {
    chainId: '0xaa36a7', // 11155111
    chainName: 'Sepolia',
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: [ETHEREUM_RPC.sepolia],
    blockExplorerUrls: [BLOCK_EXPLORERS.ethereum.sepolia],
  },
  bsc: {
    chainId: '0x38', // 56
    chainName: 'BNB Chain',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
    rpcUrls: [BSC_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.bsc.mainnet],
  },
  'bsc-testnet': {
    chainId: '0x61', // 97
    chainName: 'BSC Testnet',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
    rpcUrls: [BSC_RPC.testnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.bsc.testnet],
  },
  polygon: {
    chainId: '0x89', // 137
    chainName: 'Polygon',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18,
    },
    rpcUrls: [POLYGON_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.polygon.mainnet],
  },
  arbitrum: {
    chainId: '0xa4b1', // 42161
    chainName: 'Arbitrum One',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: [ARBITRUM_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.arbitrum.mainnet],
  },
  optimism: {
    chainId: '0xa', // 10
    chainName: 'Optimism',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: [OPTIMISM_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.optimism.mainnet],
  },
  avalanche: {
    chainId: '0xa86a', // 43114
    chainName: 'Avalanche C-Chain',
    nativeCurrency: {
      name: 'Avalanche',
      symbol: 'AVAX',
      decimals: 18,
    },
    rpcUrls: [AVALANCHE_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.avalanche.mainnet],
  },
  base: {
    chainId: '0x2105', // 8453
    chainName: 'Base',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: [BASE_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.base.mainnet],
  },
  zetachain: {
    chainId: '0x1b58', // 7000
    chainName: 'ZetaChain',
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
    rpcUrls: [ZETACHAIN_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.zetachain.mainnet],
  },
  'zetachain-testnet': {
    chainId: '0x1b59', // 7001
    chainName: 'ZetaChain Testnet',
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
    rpcUrls: [ZETACHAIN_RPC.testnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.zetachain.testnet],
  },
  solana: {
    chainId: 'solana-mainnet',
    chainName: 'Solana',
    nativeCurrency: {
      name: 'Solana',
      symbol: 'SOL',
      decimals: 9,
    },
    rpcUrls: [SOLANA_RPC.mainnet],
    blockExplorerUrls: [BLOCK_EXPLORERS.solana.mainnet],
  },
}

/**
 * Legacy configs for backwards compatibility
 * @deprecated Use ALL_CHAIN_CONFIGS instead
 */
export const MAINNET_CONFIGS = {
  ethereum: ALL_CHAIN_CONFIGS.ethereum,
  bsc: ALL_CHAIN_CONFIGS.bsc,
  zetachain: ALL_CHAIN_CONFIGS.zetachain,
  solana: ALL_CHAIN_CONFIGS.solana,
}

export const TESTNET_CONFIGS = {
  ethereum: ALL_CHAIN_CONFIGS.sepolia,
  bsc: ALL_CHAIN_CONFIGS['bsc-testnet'],
  zetachain: ALL_CHAIN_CONFIGS['zetachain-testnet'],
  solana: ALL_CHAIN_CONFIGS.solana,
}

/**
 * Default chain configs - use ALL_CHAIN_CONFIGS for all chains
 */
export const CHAIN_CONFIGS = ALL_CHAIN_CONFIGS

/**
 * 切换到指定链
 */
export async function switchToChain(chain: Chain): Promise<void> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask 未安装')
  }

  const config = CHAIN_CONFIGS[chain]
  const chainId = config.chainId

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId }],
    })
  } catch (error: any) {
    // 如果链不存在，添加链
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: config.chainId,
            chainName: config.chainName,
            nativeCurrency: config.nativeCurrency,
            rpcUrls: config.rpcUrls,
            blockExplorerUrls: config.blockExplorerUrls,
          },
        ],
      })
    } else {
      throw error
    }
  }
}

/**
 * Get chain display name
 */
export function getChainDisplayName(chain: Chain): string {
  const config = CHAIN_CONFIGS[chain]
  if (!config) {
    console.warn(`Chain config not found for: ${chain}`)
    return chain.toUpperCase()
  }
  return config.chainName
}

/**
 * Get block explorer transaction URL
 */
export function getExplorerTxUrl(chain: Chain, txHash: string): string {
  const config = CHAIN_CONFIGS[chain]
  if (!config || !config.blockExplorerUrls || config.blockExplorerUrls.length === 0) {
    console.warn(`Block explorer not found for chain: ${chain}`)
    return '#'
  }
  
  const explorerUrl = config.blockExplorerUrls[0]
  
  // Solana uses different URL format
  if (chain === 'solana') {
    return `${explorerUrl}/tx/${txHash}`
  }
  
  // EVM chains use /tx/ format
  return `${explorerUrl}/tx/${txHash}`
}

