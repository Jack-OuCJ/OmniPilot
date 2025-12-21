/**
 * RPC Configuration
 * Centralized RPC endpoints for all supported chains
 * 
 * NOTE: Do NOT hardcode RPC URLs anywhere else in the codebase.
 * Always import from this file to ensure consistency.
 */

/**
 * Get Alchemy API Key from environment
 * For MCP server, API key should be passed via environment variable
 */
const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY || ''

/**
 * RPC URLs for all supported networks
 */
export const RPC_URLS = {
  ethereum: {
    mainnet: ALCHEMY_API_KEY ? `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://eth.llamarpc.com',
    sepolia: ALCHEMY_API_KEY ? `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://sepolia.gateway.tenderly.co',
  },
  bsc: {
    mainnet: ALCHEMY_API_KEY ? `https://bnb-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://bsc-dataseed.binance.org',
    testnet: ALCHEMY_API_KEY ? `https://bnb-testnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://data-seed-prebsc-1-s1.binance.org:8545',
  },
  polygon: {
    mainnet: ALCHEMY_API_KEY ? `https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://polygon-rpc.com',
    testnet: ALCHEMY_API_KEY ? `https://polygon-amoy.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://rpc-mumbai.maticvigil.com',
  },
  arbitrum: {
    mainnet: ALCHEMY_API_KEY ? `https://arb-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://arb1.arbitrum.io/rpc',
    testnet: ALCHEMY_API_KEY ? `https://arb-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://sepolia-rollup.arbitrum.io/rpc',
  },
  optimism: {
    mainnet: ALCHEMY_API_KEY ? `https://opt-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://mainnet.optimism.io',
    testnet: ALCHEMY_API_KEY ? `https://opt-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://sepolia.optimism.io',
  },
  avalanche: {
    mainnet: ALCHEMY_API_KEY ? `https://avax-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://api.avax.network/ext/bc/C/rpc',
    testnet: ALCHEMY_API_KEY ? `https://avax-fuji.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://api.avax-test.network/ext/bc/C/rpc',
  },
  base: {
    mainnet: ALCHEMY_API_KEY ? `https://base-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://mainnet.base.org',
    testnet: ALCHEMY_API_KEY ? `https://base-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://sepolia.base.org',
  },
  zetachain: {
    mainnet: ALCHEMY_API_KEY ? `https://zetachain-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://zetachain-evm.blockpi.network/v1/rpc/public',
    testnet: ALCHEMY_API_KEY ? `https://zetachain-testnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://zetachain-athens-evm.blockpi.network/v1/rpc/public',
  },
  solana: {
    mainnet: ALCHEMY_API_KEY ? `https://solana-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://api.mainnet-beta.solana.com',
    devnet: ALCHEMY_API_KEY ? `https://solana-devnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : 'https://api.devnet.solana.com',
  },
}

/**
 * Helper function to get RPC URL by chain ID
 */
export function getRpcUrlByChainId(chainId: number): string {
  const rpcMap: Record<number, string> = {
    // Ethereum
    1: RPC_URLS.ethereum.mainnet,
    11155111: RPC_URLS.ethereum.sepolia,
    
    // BSC
    56: RPC_URLS.bsc.mainnet,
    97: RPC_URLS.bsc.testnet,
    
    // Polygon
    137: RPC_URLS.polygon.mainnet,
    80001: RPC_URLS.polygon.testnet,
    
    // Arbitrum
    42161: RPC_URLS.arbitrum.mainnet,
    421614: RPC_URLS.arbitrum.testnet,
    
    // Optimism
    10: RPC_URLS.optimism.mainnet,
    11155420: RPC_URLS.optimism.testnet,
    
    // Avalanche
    43114: RPC_URLS.avalanche.mainnet,
    43113: RPC_URLS.avalanche.testnet,
    
    // Base
    8453: RPC_URLS.base.mainnet,
    84532: RPC_URLS.base.testnet,
    
    // ZetaChain
    7000: RPC_URLS.zetachain.mainnet,
    7001: RPC_URLS.zetachain.testnet,
  }
  
  const rpcUrl = rpcMap[chainId]
  if (!rpcUrl) {
    throw new Error(`Unsupported chain ID: ${chainId}`)
  }
  
  return rpcUrl
}

/**
 * Helper function to get ZetaChain RPC URL
 */
export function getZetaChainRpcUrl(chainId: number): string {
  return chainId === 7000 
    ? RPC_URLS.zetachain.mainnet 
    : RPC_URLS.zetachain.testnet
}
