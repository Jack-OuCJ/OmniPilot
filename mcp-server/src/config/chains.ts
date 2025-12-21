/**
 * MCP Server - Chain configuration
 * Centralized RPC endpoints for all supported chains
 */

import { RPC_URLS } from './rpc'

export interface ChainConfig {
  chainId: number
  chainName: string
  rpcUrl: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
}

/**
 * Re-export RPC_URLS for backward compatibility
 */
export { RPC_URLS }

/**
 * Mainnet Chain Configurations
 */
export const CHAIN_CONFIGS: Record<string, ChainConfig> = {
  ethereum: {
    chainId: 1,
    chainName: 'Ethereum Mainnet',
    rpcUrl: RPC_URLS.ethereum.mainnet,
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  sepolia: {
    chainId: 11155111,
    chainName: 'Sepolia',
    rpcUrl: RPC_URLS.ethereum.sepolia,
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  bsc: {
    chainId: 56,
    chainName: 'BNB Chain',
    rpcUrl: RPC_URLS.bsc.mainnet,
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
  },
  'bsc-testnet': {
    chainId: 97,
    chainName: 'BSC Testnet',
    rpcUrl: RPC_URLS.bsc.testnet,
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
  },
  polygon: {
    chainId: 137,
    chainName: 'Polygon Mainnet',
    rpcUrl: RPC_URLS.polygon.mainnet,
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18,
    },
  },
  arbitrum: {
    chainId: 42161,
    chainName: 'Arbitrum One',
    rpcUrl: RPC_URLS.arbitrum.mainnet,
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  optimism: {
    chainId: 10,
    chainName: 'Optimism',
    rpcUrl: RPC_URLS.optimism.mainnet,
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  avalanche: {
    chainId: 43114,
    chainName: 'Avalanche C-Chain',
    rpcUrl: RPC_URLS.avalanche.mainnet,
    nativeCurrency: {
      name: 'Avalanche',
      symbol: 'AVAX',
      decimals: 18,
    },
  },
  base: {
    chainId: 8453,
    chainName: 'Base',
    rpcUrl: RPC_URLS.base.mainnet,
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  zetachain: {
    chainId: 7000,
    chainName: 'ZetaChain',
    rpcUrl: RPC_URLS.zetachain.mainnet,
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
  },
  'zetachain-testnet': {
    chainId: 7001,
    chainName: 'ZetaChain Testnet',
    rpcUrl: RPC_URLS.zetachain.testnet,
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
  },
  solana: {
    chainId: 900, // Solana Mainnet (custom ID for internal use)
    chainName: 'Solana Mainnet',
    rpcUrl: RPC_URLS.solana.mainnet,
    nativeCurrency: {
      name: 'Solana',
      symbol: 'SOL',
      decimals: 9,
    },
  },
  'solana-devnet': {
    chainId: 901, // Solana Devnet (custom ID for internal use)
    chainName: 'Solana Devnet',
    rpcUrl: RPC_URLS.solana.devnet,
    nativeCurrency: {
      name: 'Solana',
      symbol: 'SOL',
      decimals: 9,
    },
  },
}

/**
 * ZetaChain Gateway configuration
 * Deprecated: Use zetachain-gateways.ts instead
 * This is kept for backward compatibility
 */
export const ZETACHAIN_GATEWAY = '0x6c533f7fe93fae114d0954697069df33c9b74fd7' // ZetaChain Testnet Gateway

/**
 * ZetaChain Gateway ABI
 * Used for cross-chain transfers through ZetaChain
 * 
 * Official Documentation: https://www.zetachain.com/docs/developers/chains/evm
 * 
 * RevertOptions tuple structure:
 * (address revertAddress, bool callOnRevert, address abortAddress, bytes revertMessage, uint256 onRevertGasLimit)
 */
export const GATEWAY_ABI = [
  // Deposit native gas tokens to ZetaChain
  'function deposit(address receiver, (address,bool,address,bytes,uint256) revertOptions) external payable',
  
  // Deposit ERC-20 tokens to ZetaChain
  'function deposit(address receiver, uint256 amount, address asset, (address,bool,address,bytes,uint256) revertOptions) external',
  
  // Deposit native tokens and call a Universal App on ZetaChain
  'function depositAndCall(address receiver, bytes payload, (address,bool,address,bytes,uint256) revertOptions) external payable',
  
  // Deposit ERC-20 and call a Universal App on ZetaChain
  'function depositAndCall(address receiver, uint256 amount, address asset, bytes payload, (address,bool,address,bytes,uint256) revertOptions) external',
  
  // Call a Universal App on ZetaChain without depositing tokens
  'function call(address receiver, bytes payload, (address,bool,address,bytes,uint256) revertOptions) external',
] as const

/**
 * Get chain configuration by chain name
 * @param chainName Chain name (e.g., 'ethereum', 'bsc', 'ethereum-sepolia')
 * @returns ChainConfig or undefined if not found
 */
export function getChainConfig(chainName: string): ChainConfig | undefined {
  // Normalize chain name
  const normalized = chainName.toLowerCase()
  
  // Handle special cases for testnet names
  if (normalized === 'ethereum-sepolia') {
    return CHAIN_CONFIGS['sepolia']
  }
  
  return CHAIN_CONFIGS[normalized]
}
