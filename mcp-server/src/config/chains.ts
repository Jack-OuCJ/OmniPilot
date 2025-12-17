/**
 * MCP Server - Chain configuration
 * Centralized RPC endpoints for all supported chains
 */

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
 * RPC Configuration
 */
export const RPC_URLS = {
  ethereum: {
    mainnet: 'https://eth.llamarpc.com',
    sepolia: 'https://sepolia.gateway.tenderly.co',
  },
  bsc: {
    mainnet: 'https://bsc-dataseed.binance.org',
    testnet: 'https://data-seed-prebsc-1-s1.binance.org:8545',
  },
  polygon: {
    mainnet: 'https://polygon-rpc.com',
    testnet: 'https://rpc-mumbai.maticvigil.com',
  },
  arbitrum: {
    mainnet: 'https://arb1.arbitrum.io/rpc',
    testnet: 'https://sepolia-rollup.arbitrum.io/rpc',
  },
  optimism: {
    mainnet: 'https://mainnet.optimism.io',
    testnet: 'https://sepolia.optimism.io',
  },
  avalanche: {
    mainnet: 'https://api.avax.network/ext/bc/C/rpc',
    testnet: 'https://api.avax-test.network/ext/bc/C/rpc',
  },
  base: {
    mainnet: 'https://mainnet.base.org',
    testnet: 'https://sepolia.base.org',
  },
  zetachain: {
    mainnet: 'https://zetachain-evm.blockpi.network/v1/rpc/public',
    testnet: 'https://zetachain-athens-evm.blockpi.network/v1/rpc/public',
  },
  solana: {
    mainnet: 'https://solana-mainnet.g.alchemy.com/v2/JNijexj8R_dQqva7UhBTBC0o5zQycchH',
    devnet: 'https://api.devnet.solana.com',
  },
}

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
    chainId: 0, // Solana doesn't use EVM chain IDs
    chainName: 'Solana',
    rpcUrl: RPC_URLS.solana.mainnet,
    nativeCurrency: {
      name: 'Solana',
      symbol: 'SOL',
      decimals: 9,
    },
  },
}

/**
 * ZetaChain Gateway configuration
 */
export const ZETACHAIN_GATEWAY = '0xF0a3F93Ed1B126142E61423F9546bf1323Ff82DF'

/**
 * Gateway ABI (minimal for transaction building)
 */
export const GATEWAY_ABI = [
  {
    inputs: [
      { name: 'destinationChainId', type: 'uint256' },
      { name: 'destinationAddress', type: 'bytes' },
      { name: 'destinationGasLimit', type: 'uint256' }
    ],
    name: 'sendZeta',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
] as const
