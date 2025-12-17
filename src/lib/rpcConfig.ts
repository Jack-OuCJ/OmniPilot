/**
 * RPC Configuration
 * Centralized RPC endpoints for all supported chains
 * Modify these URLs to use your own RPC providers
 */

/**
 * Ethereum RPC endpoints
 */
export const ETHEREUM_RPC = {
  mainnet: 'https://eth-mainnet.g.alchemy.com/v2/JNijexj8R_dQqva7UhBTBC0o5zQycchH',
  sepolia: 'https://eth-sepolia.g.alchemy.com/v2/JNijexj8R_dQqva7UhBTBC0o5zQycchH',
}

/**
 * BSC (Binance Smart Chain) RPC endpoints
 */
export const BSC_RPC = {
  mainnet: 'https://bsc-dataseed.binance.org',
  testnet: 'https://data-seed-prebsc-1-s1.binance.org:8545',
}

/**
 * ZetaChain RPC endpoints
 */
export const ZETACHAIN_RPC = {
  mainnet: 'https://zetachain-evm.blockpi.network/v1/rpc/public',
  testnet: 'https://zetachain-athens-evm.blockpi.network/v1/rpc/public',
}

/**
 * Solana RPC endpoints
 * Using multiple public RPCs for better reliability
 */
export const SOLANA_RPC = {
  mainnet: 'https://solana-mainnet.g.alchemy.com/v2/JNijexj8R_dQqva7UhBTBC0o5zQycchH',
  devnet: 'https://api.devnet.solana.com',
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
    testnet: 'https://athens.explorer.zetachain.com',
  },
  solana: {
    mainnet: 'https://explorer.solana.com',
    devnet: 'https://explorer.solana.com/?cluster=devnet',
  },
}
