/**
 * RPC Configuration
 * Centralized RPC endpoints for all supported chains
 * Modify these URLs to use your own RPC providers
 */

/**
 * Get Alchemy API Key from environment
 */
const ALCHEMY_API_KEY = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || ''

/**
 * Ethereum RPC endpoints
 */
export const ETHEREUM_RPC = {
  mainnet: `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  sepolia: `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * BSC (Binance Smart Chain) RPC endpoints
 */
export const BSC_RPC = {
  mainnet: `https://bnb-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://bnb-testnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Polygon RPC endpoints
 */
export const POLYGON_RPC = {
  mainnet: `https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://polygon-amoy.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Arbitrum RPC endpoints
 */
export const ARBITRUM_RPC = {
  mainnet: `https://arb-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://arb-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Optimism RPC endpoints
 */
export const OPTIMISM_RPC = {
  mainnet: `https://opt-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://opt-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Avalanche RPC endpoints
 */
export const AVALANCHE_RPC = {
  mainnet: `https://avax-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://avax-fuji.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Base RPC endpoints
 */
export const BASE_RPC = {
  mainnet: `https://base-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://base-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * ZetaChain RPC endpoints
 */
export const ZETACHAIN_RPC = {
  mainnet: `https://zetachain-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  testnet: `https://zetachain-testnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Solana RPC endpoints
 * Using multiple public RPCs for better reliability
 */
export const SOLANA_RPC = {
  mainnet: `https://solana-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
  devnet: `https://solana-devnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
}

/**
 * Block Explorer URLs
 */
export const BLOCK_EXPLORERS = {
  ethereum: {
    mainnet: 'https://etherscan.io',
    sepolia: 'https://sepolia.etherscan.io',
  },
  bsc: {
    mainnet: 'https://bscscan.com',
    testnet: 'https://testnet.bscscan.com',
  },
  zetachain: {
    mainnet: 'https://zetascan.com',
    testnet: 'https://testnet.zetascan.com',
  },
  polygon: {
    mainnet: 'https://polygonscan.com',
    testnet: 'https://mumbai.polygonscan.com',
  },
  arbitrum: {
    mainnet: 'https://arbiscan.io',
    testnet: 'https://sepolia.arbiscan.io',
  },
  optimism: {
    mainnet: 'https://optimistic.etherscan.io',
    testnet: 'https://sepolia-optimism.etherscan.io',
  },
  avalanche: {
    mainnet: 'https://snowtrace.io',
    testnet: 'https://testnet.snowtrace.io',
  },
  base: {
    mainnet: 'https://basescan.org',
    testnet: 'https://sepolia.basescan.org',
  },
  solana: {
    mainnet: 'https://solscan.io',
    devnet: 'https://solscan.io',
    testnet: 'https://solscan.io',
  },
}

/**
 * Get Solana explorer URL for transaction
 * Automatically adds cluster parameter for devnet/testnet
 */
export function getSolanaExplorerUrl(txHash: string, network: 'mainnet' | 'devnet' | 'testnet' = 'mainnet'): string {
  const baseUrl = BLOCK_EXPLORERS.solana[network]
  if (network === 'mainnet') {
    return `${baseUrl}/tx/${txHash}`
  }
  return `${baseUrl}/tx/${txHash}?cluster=${network}`
}
