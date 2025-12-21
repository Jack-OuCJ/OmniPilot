/**
 * ZetaChain Gateway Contract Addresses
 * 
 * These are the official ZetaChain gateway contracts deployed on various chains
 * for cross-chain interactions. Use these addresses when performing cross-chain
 * transfers through ZetaChain.
 * 
 * Source: https://www.zetachain.com/docs/reference/network/contracts/
 * Data: 
 * - Mainnet: https://raw.githubusercontent.com/zeta-chain/protocol-contracts-evm/main/data/addresses.mainnet.json
 * - Testnet: https://raw.githubusercontent.com/zeta-chain/protocol-contracts-evm/main/data/addresses.testnet.json
 * 
 * Last Updated: 2025-12-17
 */

export interface GatewayConfig {
  chain: string;
  chainId: number;
  gateway: string;
}

/**
 * Mainnet Gateway Addresses
 * 
 * These are the production gateway contracts on mainnet chains
 */
export const MAINNET_GATEWAYS: GatewayConfig[] = [
  {
    chain: "eth_mainnet",
    chainId: 1,
    gateway: "0x48B9AACC350b20147001f88821d31731Ba4C30ed"
  },
  {
    chain: "bsc_mainnet",
    chainId: 56,
    gateway: "0x48B9AACC350b20147001f88821d31731Ba4C30ed"
  },
  {
    chain: "sui_mainnet",
    chainId: 105,
    gateway: "0x1db3a54b99c2741bf8b8aaa8266d6e7b6daf0c702a5ef5b0d6e9e6cf12527a90,0xba477ad7b87a31fde3d29c4e4512329d7340ec23e61f130ebb4d0169ba37e189"
  },
  {
    chain: "polygon_mainnet",
    chainId: 137,
    gateway: "0x48B9AACC350b20147001f88821d31731Ba4C30ed"
  },
  {
    chain: "solana_mainnet",
    chainId: 900,
    gateway: "ZETAjseVjuFsxdRxo6MmTCvqFwb3ZHUx56Co3vCmGis"
  },
  {
    chain: "base_mainnet",
    chainId: 8453,
    gateway: "0x48B9AACC350b20147001f88821d31731Ba4C30ed"
  },
  {
    chain: "arbitrum_mainnet",
    chainId: 42161,
    gateway: "0x1C53e188Bc2E471f9D4A4762CFf843d32C2C8549"
  },
  {
    chain: "avalanche_mainnet",
    chainId: 43114,
    gateway: "0x1C53e188Bc2E471f9D4A4762CFf843d32C2C8549"
  },
  {
    chain: "zeta_mainnet",
    chainId: 7000,
    gateway: "0xfEDD7A6e3Ef1cC470fbfbF955a22D793dDC0F44E"
  },
  {
    chain: "ton_mainnet",
    chainId: 2015140,
    gateway: "0:21f6bb20c44e7fb5efe6db87a4fead0c289cc13bd94880419cabf19688647987"
  }
];

/**
 * Testnet Gateway Addresses
 * 
 * These are the test gateway contracts on testnet/devnet chains
 */
export const TESTNET_GATEWAYS: GatewayConfig[] = [
  {
    chain: "sepolia_testnet",
    chainId: 11155111,
    gateway: "0x0c487a766110c85d301d96e33579c5b317fa4995"
  },
  {
    chain: "bsc_testnet",
    chainId: 97,
    gateway: "0x0c487a766110c85d301d96e33579c5b317fa4995"
  },
  {
    chain: "sui_testnet",
    chainId: 103,
    gateway: "0x6b2fe12c605d64e14ca69f9aba51550593ba92ff43376d0a6cc26a5ca226f9bd,0x6fc08f682551e52c2cc34362a20f744ba6a3d8d17f6583fa2f774887c4079700"
  },
  {
    chain: "solana_devnet",
    chainId: 901,
    gateway: "ZETAjseVjuFsxdRxo6MmTCvqFwb3ZHUx56Co3vCmGis"
  },
  {
    chain: "kaia_testnet",
    chainId: 1001,
    gateway: "0x17c57f0b20ff169f779aceb320c8d7297d8cb1de"
  },
  {
    chain: "zeta_testnet",
    chainId: 7001,
    gateway: "0x6c533f7fe93fae114d0954697069df33c9b74fd7"
  },
  {
    chain: "amoy_testnet",
    chainId: 80002,
    gateway: "0x0c487a766110c85d301d96e33579c5b317fa4995"
  },
  {
    chain: "base_sepolia",
    chainId: 84532,
    gateway: "0x0c487a766110c85d301d96e33579c5b317fa4995"
  },
  {
    chain: "avalanche_testnet",
    chainId: 43113,
    gateway: "0x0dA86Dc3F9B71F84a0E97B0e2291e50B7a5df10f"
  },
  {
    chain: "arbitrum_sepolia",
    chainId: 421614,
    gateway: "0x0dA86Dc3F9B71F84a0E97B0e2291e50B7a5df10f"
  },
  {
    chain: "ton_testnet",
    chainId: 2015141,
    gateway: "0:87115e4a012e747d9bce013ce2244010c6d5e3b0f88ddbc63420519b8619e5a0"
  }
];

/**
 * Get gateway address by chain ID
 * @param chainId - The chain ID to look up
 * @param isTestnet - Whether to use testnet addresses (default: false)
 * @returns Gateway address or undefined if not found
 */
export function getGatewayByChainId(chainId: number, isTestnet: boolean = false): string | undefined {
  const gateways = isTestnet ? TESTNET_GATEWAYS : MAINNET_GATEWAYS;
  return gateways.find(g => g.chainId === chainId)?.gateway;
}

/**
 * Get gateway address by chain name
 * @param chainName - The chain name to look up (e.g., "eth_mainnet", "bsc_testnet")
 * @param isTestnet - Whether to use testnet addresses (default: false)
 * @returns Gateway address or undefined if not found
 */
export function getGatewayByChainName(chainName: string, isTestnet: boolean = false): string | undefined {
  const gateways = isTestnet ? TESTNET_GATEWAYS : MAINNET_GATEWAYS;
  return gateways.find(g => g.chain === chainName)?.gateway;
}

/**
 * Get all supported chain IDs
 * @param isTestnet - Whether to get testnet chain IDs (default: false)
 * @returns Array of supported chain IDs
 */
export function getSupportedChainIds(isTestnet: boolean = false): number[] {
  const gateways = isTestnet ? TESTNET_GATEWAYS : MAINNET_GATEWAYS;
  return gateways.map(g => g.chainId);
}

/**
 * Check if a chain ID is supported
 * @param chainId - The chain ID to check
 * @param isTestnet - Whether to check in testnet (default: false)
 * @returns True if the chain is supported
 */
export function isChainSupported(chainId: number, isTestnet: boolean = false): boolean {
  return getSupportedChainIds(isTestnet).includes(chainId);
}

/**
 * Gateway address mapping by chain ID for quick lookup
 */
export const GATEWAY_BY_CHAIN_ID = {
  mainnet: Object.fromEntries(
    MAINNET_GATEWAYS.map(g => [g.chainId, g.gateway])
  ),
  testnet: Object.fromEntries(
    TESTNET_GATEWAYS.map(g => [g.chainId, g.gateway])
  )
};

/**
 * Gateway address mapping by chain name for quick lookup
 */
export const GATEWAY_BY_CHAIN_NAME = {
  mainnet: Object.fromEntries(
    MAINNET_GATEWAYS.map(g => [g.chain, g.gateway])
  ),
  testnet: Object.fromEntries(
    TESTNET_GATEWAYS.map(g => [g.chain, g.gateway])
  )
};
