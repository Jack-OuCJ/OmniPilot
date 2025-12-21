/**
 * DEX Router Addresses Configuration
 * Default DEX router for each chain
 */

export interface DexRouter {
  name: string;
  address: string;
  type: 'v2' | 'v3';
}

export const DEX_ROUTERS: Record<string, DexRouter> = {
  // Ethereum Mainnet
  ethereum: {
    name: 'Uniswap V2',
    address: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
    type: 'v2',
  },
  
  // Ethereum Sepolia Testnet
  'ethereum-sepolia': {
    name: 'Uniswap V2',
    address: '0xC532a74256D3Db42D0Bf7a0400fEFDbad7694008',
    type: 'v2',
  },
  
  // BSC Mainnet
  bsc: {
    name: 'PancakeSwap V2',
    address: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
    type: 'v2',
  },
  
  // BSC Testnet
  'bsc-testnet': {
    name: 'PancakeSwap V2',
    address: '0xD99D1c33F9fC3444f8101754aBC46c52416550D1',
    type: 'v2',
  },
  
  // Polygon Mainnet
  polygon: {
    name: 'QuickSwap',
    address: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
    type: 'v2',
  },
  
  // Arbitrum
  arbitrum: {
    name: 'Uniswap V2',
    address: '0x4752ba5dbc23f44d87826276bf6fd6b1c372ad24',
    type: 'v2',
  },
  
  // Optimism
  optimism: {
    name: 'Uniswap V2',
    address: '0x4A7b5Da61326A6379179b40d00F57E5bbDC962c2',
    type: 'v2',
  },
  
  // Avalanche C-Chain
  avalanche: {
    name: 'Trader Joe',
    address: '0x60aE616a2155Ee3d9A68541Ba4544862310933d4',
    type: 'v2',
  },
  
  // Base
  base: {
    name: 'Uniswap V2',
    address: '0x4752ba5dbc23f44d87826276bf6fd6b1c372ad24',
    type: 'v2',
  },
  
  // ZetaChain Mainnet - Swap Contract (V8: restored abi.encodePacked)
  zetachain: {
    name: 'ZetaChain Swap',
    address: '0xc75194144FF70e05759da3d26832FB9527B0ABDA',
    type: 'v2',
  },
};

/**
 * Get DEX router for a specific chain
 * @param chainName Chain name (e.g., 'ethereum', 'bsc')
 * @returns DexRouter configuration or undefined if not supported
 */
export function getDexRouter(chainName: string): DexRouter | undefined {
  return DEX_ROUTERS[chainName.toLowerCase()];
}

/**
 * Check if a chain supports DEX swap
 * @param chainName Chain name
 * @returns true if chain has DEX router configured
 */
export function isSwapSupported(chainName: string): boolean {
  return chainName.toLowerCase() in DEX_ROUTERS;
}
