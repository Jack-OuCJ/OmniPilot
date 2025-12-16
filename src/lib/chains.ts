/**
 * Multi-Chain Configuration
 * Supports ETH, BSC, ZETA with mainnet/testnet switching
 * 
 * Note: Only EVM-compatible chains are supported
 */

import { Chain } from '../types/intent'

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

// Get network environment from env
const isMainnet = process.env.NEXT_PUBLIC_NETWORK_ENV === 'mainnet'

/**
 * Mainnet Chain Configurations
 */
const MAINNET_CONFIGS: Record<Chain, ChainConfig> = {
  ethereum: {
    chainId: '0x1', // 1
    chainName: 'Ethereum Mainnet',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://eth.llamarpc.com'],
    blockExplorerUrls: ['https://etherscan.io'],
  },
  bsc: {
    chainId: '0x38', // 56
    chainName: 'BNB Smart Chain',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
    rpcUrls: ['https://bsc-dataseed.binance.org'],
    blockExplorerUrls: ['https://bscscan.com'],
  },
  zetachain: {
    chainId: '0x1b58', // 7000
    chainName: 'ZetaChain Mainnet',
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
    rpcUrls: ['https://zetachain-evm.blockpi.network/v1/rpc/public'],
    blockExplorerUrls: ['https://zetascan.com'],
  },
  solana: {
    chainId: 'solana-mainnet',
    chainName: 'Solana Mainnet',
    nativeCurrency: {
      name: 'Solana',
      symbol: 'SOL',
      decimals: 9,
    },
    rpcUrls: ['https://api.mainnet-beta.solana.com'],
    blockExplorerUrls: ['https://explorer.solana.com'],
  },
}

/**
 * Testnet Chain Configurations
 */
const TESTNET_CONFIGS: Record<Chain, ChainConfig> = {
  ethereum: {
    chainId: '0xaa36a7', // 11155111 (Sepolia)
    chainName: 'Sepolia Testnet',
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://sepolia.gateway.tenderly.co'],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  },
  bsc: {
    chainId: '0x61', // 97
    chainName: 'BSC Testnet',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
    rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545'],
    blockExplorerUrls: ['https://testnet.bscscan.com'],
  },
  zetachain: {
    chainId: '0x1b59', // 7001
    chainName: 'ZetaChain Athens Testnet',
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
    rpcUrls: ['https://zetachain-athens-evm.blockpi.network/v1/rpc/public'],
    blockExplorerUrls: ['https://athens.explorer.zetachain.com'],
  },
  solana: {
    chainId: 'solana-devnet',
    chainName: 'Solana Devnet',
    nativeCurrency: {
      name: 'Solana',
      symbol: 'SOL',
      decimals: 9,
    },
    rpcUrls: ['https://api.devnet.solana.com'],
    blockExplorerUrls: ['https://explorer.solana.com/?cluster=devnet'],
  },
}

/**
 * Get chain configurations based on network environment
 */
export const CHAIN_CONFIGS: Record<Chain, ChainConfig> = isMainnet
  ? MAINNET_CONFIGS
  : TESTNET_CONFIGS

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
 * 获取链的显示名称
 */
export function getChainDisplayName(chain: Chain): string {
  return CHAIN_CONFIGS[chain].chainName
}

