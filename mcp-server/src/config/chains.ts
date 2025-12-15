/**
 * MCP Server - Chain configuration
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

export const CHAIN_CONFIGS: Record<string, ChainConfig> = {
  zetachain: {
    chainId: 7000,
    chainName: 'ZetaChain Mainnet',
    rpcUrl: 'https://zetachain-evm.blockpi.network/v1/rpc/public',
    nativeCurrency: {
      name: 'ZETA',
      symbol: 'ZETA',
      decimals: 18,
    },
  },
  bsc: {
    chainId: 56,
    chainName: 'BNB Smart Chain',
    rpcUrl: 'https://bsc-dataseed.binance.org',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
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
