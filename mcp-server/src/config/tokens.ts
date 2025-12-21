/**
 * Token Addresses Configuration
 * Pre-configured token contract addresses for each chain
 */

export interface TokenInfo {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
}

export const TOKENS: Record<string, Record<string, TokenInfo>> = {
  // Ethereum Mainnet
  ethereum: {
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      decimals: 6,
    },
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      decimals: 6,
    },
    DAI: {
      symbol: 'DAI',
      name: 'Dai Stablecoin',
      address: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
      decimals: 18,
    },
    WBTC: {
      symbol: 'WBTC',
      name: 'Wrapped BTC',
      address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
      decimals: 8,
    },
  },
  
  // Ethereum Sepolia Testnet
  'ethereum-sepolia': {
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
      decimals: 6,
    },
  },
  
  // BSC Mainnet
  bsc: {
    WBNB: {
      symbol: 'WBNB',
      name: 'Wrapped BNB',
      address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
      decimals: 18,
    },
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0x55d398326f99059fF775485246999027B3197955',
      decimals: 18,
    },
    BUSD: {
      symbol: 'BUSD',
      name: 'Binance USD',
      address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
      decimals: 18,
    },
    ETH: {
      symbol: 'ETH',
      name: 'Ethereum Token',
      address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
      decimals: 18,
    },
  },
  
  // BSC Testnet
  'bsc-testnet': {
    WBNB: {
      symbol: 'WBNB',
      name: 'Wrapped BNB',
      address: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x64544969ed7EBf5f083679233325356EbE738930',
      decimals: 18,
    },
  },
  
  // Polygon Mainnet
  polygon: {
    WMATIC: {
      symbol: 'WMATIC',
      name: 'Wrapped Matic',
      address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      decimals: 6,
    },
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      decimals: 6,
    },
    DAI: {
      symbol: 'DAI',
      name: 'Dai Stablecoin',
      address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
      decimals: 18,
    },
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
      decimals: 18,
    },
  },
  
  // Arbitrum
  arbitrum: {
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
      decimals: 6,
    },
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
      decimals: 6,
    },
    ARB: {
      symbol: 'ARB',
      name: 'Arbitrum',
      address: '0x912CE59144191C1204E64559FE8253a0e49E6548',
      decimals: 18,
    },
  },
  
  // Optimism
  optimism: {
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0x4200000000000000000000000000000000000006',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
      decimals: 6,
    },
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58',
      decimals: 6,
    },
    OP: {
      symbol: 'OP',
      name: 'Optimism',
      address: '0x4200000000000000000000000000000000000042',
      decimals: 18,
    },
  },
  
  // Avalanche C-Chain
  avalanche: {
    WAVAX: {
      symbol: 'WAVAX',
      name: 'Wrapped AVAX',
      address: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E',
      decimals: 6,
    },
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7',
      decimals: 6,
    },
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB',
      decimals: 18,
    },
  },
  
  // Base
  base: {
    WETH: {
      symbol: 'WETH',
      name: 'Wrapped Ether',
      address: '0x4200000000000000000000000000000000000006',
      decimals: 18,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      decimals: 6,
    },
    DAI: {
      symbol: 'DAI',
      name: 'Dai Stablecoin',
      address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
      decimals: 18,
    },
  },

  // Solana Mainnet
  solana: {
    USDT: {
      symbol: 'USDT',
      name: 'Tether USD',
      address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT SPL Token
      decimals: 6,
    },
    USDC: {
      symbol: 'USDC',
      name: 'USD Coin',
      address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC SPL Token
      decimals: 6,
    },
    TRUMP: {
      symbol: 'TRUMP',
      name: 'TRUMP Token',
      address: '6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN', // TRUMP SPL Token (example address)
      decimals: 6,
    },
  },
};

/**
 * Get token info by symbol and chain
 * @param chainName Chain name (e.g., 'ethereum', 'bsc')
 * @param symbol Token symbol (e.g., 'USDC', 'WETH')
 * @returns TokenInfo or undefined if not found
 */
export function getToken(chainName: string, symbol: string): TokenInfo | undefined {
  const chainTokens = TOKENS[chainName.toLowerCase()];
  if (!chainTokens) return undefined;
  return chainTokens[symbol.toUpperCase()];
}

/**
 * Get all supported tokens for a chain
 * @param chainName Chain name
 * @returns Array of TokenInfo
 */
export function getChainTokens(chainName: string): TokenInfo[] {
  const chainTokens = TOKENS[chainName.toLowerCase()];
  if (!chainTokens) return [];
  return Object.values(chainTokens);
}

/**
 * Check if a token is supported on a chain
 * @param chainName Chain name
 * @param symbol Token symbol
 * @returns true if token is supported
 */
export function isTokenSupported(chainName: string, symbol: string): boolean {
  return getToken(chainName, symbol) !== undefined;
}

/**
 * Get wrapped native token symbol for a chain
 * @param chainName Chain name
 * @returns Wrapped token symbol (e.g., 'WETH', 'WBNB', 'WMATIC')
 */
export function getWrappedNativeToken(chainName: string): string | undefined {
  const lowerChain = chainName.toLowerCase();
  if (lowerChain.includes('ethereum') || lowerChain.includes('sepolia')) return 'WETH';
  if (lowerChain.includes('bsc')) return 'WBNB';
  if (lowerChain.includes('polygon')) return 'WMATIC';
  if (lowerChain.includes('arbitrum')) return 'WETH';
  if (lowerChain.includes('optimism')) return 'WETH';
  if (lowerChain.includes('avalanche')) return 'WAVAX';
  if (lowerChain.includes('base')) return 'WETH';
  return undefined;
}
