/**
 * ZRC-20 Token Addresses on ZetaChain
 * 
 * These are the addresses of native tokens wrapped as ZRC-20 on ZetaChain.
 * When doing cross-chain transfers, we need to specify which ZRC-20 token
 * to use as the intermediate asset.
 * 
 * Data source: https://www.zetachain.com/docs/developers/chains/list
 * API: https://zetachain-athens.blockpi.network/lcd/v1/public/zeta-chain/observer/supportedChains
 */

export interface ZRC20TokenInfo {
  symbol: string          // e.g., "ETH.ETHSEP", "SOL.SOL"
  address: string         // ZRC-20 contract address on ZetaChain
  chainId: number         // Source chain ID
  chainName: string       // Human-readable chain name
  isNative: boolean       // Whether this is the native token of the chain
}

/**
 * ZRC-20 Token Addresses - Testnet
 * 
 * Source: https://www.zetachain.com/docs/reference/network/contracts
 * Date: 2025-12-19
 */
export const ZRC20_ADDRESSES_TESTNET: Record<string, ZRC20TokenInfo[]> = {
  // Ethereum Sepolia (chainId: 11155111)
  'ethereum': [
    {
      symbol: 'ETH.ETHSEP',
      address: '0x05BA149A7bd6dC1F937fA9046A9e05C05f3b18b0',
      chainId: 11155111,
      chainName: 'sepolia_testnet',
      isNative: true
    },
    {
      symbol: 'USDC.ETHSEP',
      address: '0xcC683A782f4B30c138787CB5576a86AF66fdc31d',
      chainId: 11155111,
      chainName: 'sepolia_testnet',
      isNative: false
    },
    {
      symbol: 'USDTT.SEPOLIA',
      address: '0xD45F47412073b75B7c70728aD9A45Dee0ee01bac',
      chainId: 11155111,
      chainName: 'sepolia_testnet',
      isNative: false
    },
    {
      symbol: 'USDCT.SEPOLIA',
      address: '0xe134d947644F90486C8106Ee528b1CD3e54A385e',
      chainId: 11155111,
      chainName: 'sepolia_testnet',
      isNative: false
    }
  ],
  
  // BSC Testnet (chainId: 97)
  'bsc': [
    {
      symbol: 'BNB.BSC',
      address: '0xd97B1de3619ed2c6BEb3860147E30cA8A7dC9891',
      chainId: 97,
      chainName: 'bsc_testnet',
      isNative: true
    },
    {
      symbol: 'USDC.BSC',
      address: '0x7c8dDa80bbBE1254a7aACf3219EBe1481c6E01d7',
      chainId: 97,
      chainName: 'bsc_testnet',
      isNative: false
    }
  ],
  
  // Solana Devnet (chainId: 901)
  'solana': [
    {
      symbol: 'SOL.SOL',
      address: '0xADF73ebA3Ebaa7254E859549A44c74eF7cff7501',
      chainId: 901,
      chainName: 'solana_devnet',
      isNative: true
    },
    {
      symbol: 'USDC.SOL',
      address: '0xD10932EB3616a937bd4a2652c87E9FeBbAce53e5',
      chainId: 901,
      chainName: 'solana_devnet',
      isNative: false
    }
  ],
  
  // Base Sepolia (chainId: 84532)
  'base': [
    {
      symbol: 'ETH.BASESEP',
      address: '0x236b0DE675cC8F46AE186897fCCeFe3370C9eDeD',
      chainId: 84532,
      chainName: 'base_sepolia',
      isNative: true
    },
    {
      symbol: 'USDCT.BASESEP',
      address: '0x4888591FC8529b6a9B3B67b7aE93D3Ef4226BcE4',
      chainId: 84532,
      chainName: 'base_sepolia',
      isNative: false
    },
    {
      symbol: 'USDTT.BASESEP',
      address: '0x960eC27edE698F8F1977C6A32a75ac937a9c8381',
      chainId: 84532,
      chainName: 'base_sepolia',
      isNative: false
    },
    {
      symbol: 'USDC.BASESEP',
      address: '0xd0eFed75622e7AA4555EE44F296dA3744E3ceE19',
      chainId: 84532,
      chainName: 'base_sepolia',
      isNative: false
    }
  ],
  
  // Arbitrum Sepolia (chainId: 421614)
  'arbitrum': [
    {
      symbol: 'ETH.ARBSEP',
      address: '0x1de70f3e971B62A0707dA18100392af14f7fB677',
      chainId: 421614,
      chainName: 'arbitrum_sepolia',
      isNative: true
    },
    {
      symbol: 'USDTT.ARBSEP',
      address: '0x0BB6086F94585c3CC8d6c587627f09877B452FD3',
      chainId: 421614,
      chainName: 'arbitrum_sepolia',
      isNative: false
    },
    {
      symbol: 'UPKRW.ARBSEP',
      address: '0x0ca762FA958194795320635c11fF0C45C6412958',
      chainId: 421614,
      chainName: 'arbitrum_sepolia',
      isNative: false
    },
    {
      symbol: 'USDC.ARBSEP',
      address: '0x4bC32034caCcc9B7e02536945eDbC286bACbA073',
      chainId: 421614,
      chainName: 'arbitrum_sepolia',
      isNative: false
    },
    {
      symbol: 'USDCT.ARBSEP',
      address: '0x8eb120dFDeD678E681559Ae1586Fd0F55077a1A1',
      chainId: 421614,
      chainName: 'arbitrum_sepolia',
      isNative: false
    }
  ],
  
  // Avalanche Testnet (chainId: 43113)
  'avalanche': [
    {
      symbol: 'AVAX.FUJI',
      address: '0xEe9CC614D03e7Dbe994b514079f4914a605B4719',
      chainId: 43113,
      chainName: 'avalanche_testnet',
      isNative: true
    },
    {
      symbol: 'USDC.FUJI',
      address: '0x8344d6f84d26f998fa070BbEA6D2E15E359e2641',
      chainId: 43113,
      chainName: 'avalanche_testnet',
      isNative: false
    },
    {
      symbol: 'USDCT.FUJI',
      address: '0x93dEB52A99EFe14c1383f3bd0F58bb29Ad6dA0FC',
      chainId: 43113,
      chainName: 'avalanche_testnet',
      isNative: false
    },
    {
      symbol: 'USDTT.FUJI',
      address: '0xc96dBbC62235f8B7f498DB95eBcbe7EE2128C17f',
      chainId: 43113,
      chainName: 'avalanche_testnet',
      isNative: false
    },
    {
      symbol: 'HanaKRW.FUJI',
      address: '0xE8d7796535F1cd63F0fe8D631E68eACe6839869B',
      chainId: 43113,
      chainName: 'avalanche_testnet',
      isNative: false
    }
  ],
  
  // Bitcoin Testnet (chainId: 18334)
  'bitcoin': [
    {
      symbol: 'tBTC.BTC',
      address: '0xfC9201f4116aE6b054722E10b98D904829b469c3',
      chainId: 18334,
      chainName: 'btc_testnet4',
      isNative: true
    },
    {
      symbol: 'sBTC.BTC',
      address: '0xdbfF6471a79E5374d771922F2194eccc42210B9F',
      chainId: 18333,
      chainName: 'btc_signet_testnet',
      isNative: true
    }
  ],
  
  // Polygon Amoy (chainId: 80002)
  'polygon': [
    {
      symbol: 'POL.AMOY',
      address: '0x777915D031d1e8144c90D025C594b3b8Bf07a08d',
      chainId: 80002,
      chainName: 'amoy_testnet',
      isNative: true
    },
    {
      symbol: 'USDC.AMOY',
      address: '0xe573a6e11f8506620F123DBF930222163D46BCB6',
      chainId: 80002,
      chainName: 'amoy_testnet',
      isNative: false
    }
  ],
  
  // Kaia Testnet (chainId: 1001)
  'kaia': [
    {
      symbol: 'KAIA.KAIROS',
      address: '0xe1A4f44b12eb72DC6da556Be9Ed1185141d7C23c',
      chainId: 1001,
      chainName: 'kaia_testnet',
      isNative: true
    },
    {
      symbol: 'KBKRW.KAIROS',
      address: '0x2Db395976CDb9eeFCc8920F4F2f0736f1D575794',
      chainId: 1001,
      chainName: 'kaia_testnet',
      isNative: false
    },
    {
      symbol: 'TSKRW.KAIROS',
      address: '0xEb646191FcCb5Bfc1e7A121D3847590aAc840a53',
      chainId: 1001,
      chainName: 'kaia_testnet',
      isNative: false
    }
  ],
  
  // Sui Testnet (chainId: 103)
  'sui': [
    {
      symbol: 'SUI.SUI',
      address: '0x3e128c169564DD527C8e9bd85124BF6A890E5a5f',
      chainId: 103,
      chainName: 'sui_testnet',
      isNative: true
    },
    {
      symbol: 'USDC.SUI',
      address: '0xE80e3e8Ac1C19c744d4c2147172489BEAF23E3C5',
      chainId: 103,
      chainName: 'sui_testnet',
      isNative: false
    }
  ],
  
  // TON Testnet (chainId: 2015141)
  'ton': [
    {
      symbol: 'TON.TON',
      address: '0x54Bf2B1E91FCb56853097BD2545750d218E245e1',
      chainId: 2015141,
      chainName: 'ton_testnet',
      isNative: true
    }
  ]
}

/**
 * ZRC-20 Token Addresses - Mainnet
 * 
 * Source: https://www.zetachain.com/docs/reference/network/contracts
 * Date: 2025-12-19
 */
export const ZRC20_ADDRESSES_MAINNET: Record<string, ZRC20TokenInfo[]> = {
  // Ethereum Mainnet (chainId: 1)
  'ethereum': [
    {
      symbol: 'ETH.ETH',
      address: '0xd97B1de3619ed2c6BEb3860147E30cA8A7dC9891',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.ETH',
      address: '0x0cbe0dF132a6c6B4a2974Fa1b7Fb953CF0Cc798a',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'USDT.ETH',
      address: '0x7c8dDa80bbBE1254a7aACf3219EBe1481c6E01d7',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'WBTC.ETH',
      address: '0xd0eFed75622e7AA4555EE44F296dA3744E3ceE19',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'DAI.ETH',
      address: '0xcC683A782f4B30c138787CB5576a86AF66fdc31d',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'PEPE.ETH',
      address: '0x236b0DE675cC8F46AE186897fCCeFe3370C9eDeD',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'SHIB.ETH',
      address: '0x777915D031d1e8144c90D025C594b3b8Bf07a08d',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'CBBTC.ETH',
      address: '0x3e128c169564DD527C8e9bd85124BF6A890E5a5f',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'ULTI.ETH',
      address: '0xe573a6e11f8506620F123DBF930222163D46BCB6',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    },
    {
      symbol: 'NPC.ETH',
      address: '0xe1A4f44b12eb72DC6da556Be9Ed1185141d7C23c',
      chainId: 1,
      chainName: 'eth_mainnet',
      isNative: false
    }
  ],

  // BSC Mainnet (chainId: 56)
  'bsc': [
    {
      symbol: 'BNB.BSC',
      address: '0x48f80608B672DC30DC7e3dbBd0343c5F02C738Eb',
      chainId: 56,
      chainName: 'bsc_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.BSC',
      address: '0x05BA149A7bd6dC1F937fA9046A9e05C05f3b18b0',
      chainId: 56,
      chainName: 'bsc_mainnet',
      isNative: false
    },
    {
      symbol: 'USDT.BSC',
      address: '0x91d4F0D54090Df2D81e834c3c8CE71C6c865e79F',
      chainId: 56,
      chainName: 'bsc_mainnet',
      isNative: false
    },
    {
      symbol: 'ULTI.BSC',
      address: '0xD10932EB3616a937bd4a2652c87E9FeBbAce53e5',
      chainId: 56,
      chainName: 'bsc_mainnet',
      isNative: false
    }
  ],

  // Solana Mainnet (chainId: 900)
  'solana': [
    {
      symbol: 'SOL.SOL',
      address: '0x4bC32034caCcc9B7e02536945eDbC286bACbA073',
      chainId: 900,
      chainName: 'solana_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.SOL',
      address: '0x8344d6f84d26f998fa070BbEA6D2E15E359e2641',
      chainId: 900,
      chainName: 'solana_mainnet',
      isNative: false
    },
    {
      symbol: 'USDT.SOL',
      address: '0xEe9CC614D03e7Dbe994b514079f4914a605B4719',
      chainId: 900,
      chainName: 'solana_mainnet',
      isNative: false
    },
    {
      symbol: 'CBBTC.SOL',
      address: '0x54Bf2B1E91FCb56853097BD2545750d218E245e1',
      chainId: 900,
      chainName: 'solana_mainnet',
      isNative: false
    }
  ],

  // Base Mainnet (chainId: 8453)
  'base': [
    {
      symbol: 'ETH.BASE',
      address: '0x1de70f3e971B62A0707dA18100392af14f7fB677',
      chainId: 8453,
      chainName: 'base_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.BASE',
      address: '0x96152E6180E085FA57c7708e18AF8F05e37B479D',
      chainId: 8453,
      chainName: 'base_mainnet',
      isNative: false
    },
    {
      symbol: 'CBBTC.BASE',
      address: '0xE80e3e8Ac1C19c744d4c2147172489BEAF23E3C5',
      chainId: 8453,
      chainName: 'base_mainnet',
      isNative: false
    }
  ],

  // Arbitrum One (chainId: 42161)
  'arbitrum': [
    {
      symbol: 'ETH.ARB',
      address: '0xA614Aebf7924A3Eb4D066aDCA5595E4980407f1d',
      chainId: 42161,
      chainName: 'arbitrum_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.ARB',
      address: '0x0327f0660525b15Cdb8f1f5FBF0dD7Cd5Ba182aD',
      chainId: 42161,
      chainName: 'arbitrum_mainnet',
      isNative: false
    },
    {
      symbol: 'USDT.ARB',
      address: '0x0ca762FA958194795320635c11fF0C45C6412958',
      chainId: 42161,
      chainName: 'arbitrum_mainnet',
      isNative: false
    }
  ],

  // Avalanche C-Chain (chainId: 43114)
  'avalanche': [
    {
      symbol: 'AVAX.AVAX',
      address: '0xE8d7796535F1cd63F0fe8D631E68eACe6839869B',
      chainId: 43114,
      chainName: 'avalanche_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.AVAX',
      address: '0xa52Ad01A1d62b408fFe06C2467439251da61E4a9',
      chainId: 43114,
      chainName: 'avalanche_mainnet',
      isNative: false
    },
    {
      symbol: 'USDT.AVAX',
      address: '0x2Db395976CDb9eeFCc8920F4F2f0736f1D575794',
      chainId: 43114,
      chainName: 'avalanche_mainnet',
      isNative: false
    }
  ],

  // Bitcoin Mainnet (chainId: 8332)
  'bitcoin': [
    {
      symbol: 'BTC.BTC',
      address: '0x13A0c5930C028511Dc02665E7285134B6d11A5f4',
      chainId: 8332,
      chainName: 'btc_mainnet',
      isNative: true
    }
  ],

  // Polygon PoS (chainId: 137)
  'polygon': [
    {
      symbol: 'POL.POL',
      address: '0xADF73ebA3Ebaa7254E859549A44c74eF7cff7501',
      chainId: 137,
      chainName: 'polygon_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.POL',
      address: '0xfC9201f4116aE6b054722E10b98D904829b469c3',
      chainId: 137,
      chainName: 'polygon_mainnet',
      isNative: false
    },
    {
      symbol: 'USDT.POL',
      address: '0xdbfF6471a79E5374d771922F2194eccc42210B9F',
      chainId: 137,
      chainName: 'polygon_mainnet',
      isNative: false
    }
  ],

  // Sui Mainnet (chainId: 101)
  'sui': [
    {
      symbol: 'SUI.SUI',
      address: '0xEb646191FcCb5Bfc1e7A121D3847590aAc840a53',
      chainId: 101,
      chainName: 'sui_mainnet',
      isNative: true
    },
    {
      symbol: 'USDC.SUI',
      address: '0xe134d947644F90486C8106Ee528b1CD3e54A385e',
      chainId: 101,
      chainName: 'sui_mainnet',
      isNative: false
    }
  ],

  // TON Mainnet (chainId: -1 or custom)
  'ton': [
    {
      symbol: 'TON.TON',
      address: '0xD45F47412073b75B7c70728aD9A45Dee0ee01bac',
      chainId: 607,
      chainName: 'ton_mainnet',
      isNative: true
    }
  ]
}

/**
 * Get the native ZRC-20 token for a given chain
 * @param chainName - The chain name (e.g., "ethereum", "solana", "bsc")
 * @param isTestnet - Whether to use testnet addresses (default: true)
 * @returns ZRC20TokenInfo for the native token, or undefined if not found
 */
export function getNativeZRC20(chainName: string, isTestnet: boolean = true): ZRC20TokenInfo | undefined {
  const normalizedChainName = chainName.toLowerCase()
  const addressMap = isTestnet ? ZRC20_ADDRESSES_TESTNET : ZRC20_ADDRESSES_MAINNET
  const tokens = addressMap[normalizedChainName]
  
  if (!tokens || tokens.length === 0) {
    return undefined
  }
  
  // Find the native token (isNative: true)
  return tokens.find(token => token.isNative)
}

/**
 * Get all ZRC-20 tokens for a given chain
 * @param chainName - The chain name (e.g., "ethereum", "solana", "bsc")
 * @param isTestnet - Whether to use testnet addresses (default: true)
 * @returns Array of ZRC20TokenInfo, or empty array if not found
 */
export function getZRC20TokensByChain(chainName: string, isTestnet: boolean = true): ZRC20TokenInfo[] {
  const normalizedChainName = chainName.toLowerCase()
  const addressMap = isTestnet ? ZRC20_ADDRESSES_TESTNET : ZRC20_ADDRESSES_MAINNET
  return addressMap[normalizedChainName] || []
}

/**
 * Get ZRC-20 token address by symbol or chain name
 * @param symbolOrChain - Token symbol (e.g., "SOL", "ETH") or chain name (e.g., "solana", "ethereum")
 * @param chainName - Optional chain name to narrow down the search
 * @param isTestnet - Whether to use testnet addresses (default: true)
 * @returns ZRC20TokenInfo or undefined if not found
 */
export function getZRC20BySymbol(symbolOrChain: string, chainName?: string, isTestnet: boolean = true): ZRC20TokenInfo | undefined {
  const normalized = symbolOrChain.toUpperCase()
  const addressMap = isTestnet ? ZRC20_ADDRESSES_TESTNET : ZRC20_ADDRESSES_MAINNET
  
  // If chainName is provided, search within that chain only
  if (chainName) {
    const tokens = getZRC20TokensByChain(chainName, isTestnet)
    return tokens.find(token => 
      token.symbol.toUpperCase().includes(normalized) ||
      token.symbol.split('.')[0] === normalized
    )
  }
  
  // Otherwise search all chains
  for (const chain of Object.keys(addressMap)) {
    const tokens = addressMap[chain]
    const found = tokens.find(token => 
      token.symbol.toUpperCase().includes(normalized) ||
      token.symbol.split('.')[0] === normalized
    )
    if (found) return found
  }
  
  return undefined
}

/**
 * Query ZRC-20 addresses from ZetaChain
 * 
 * This function should query the SystemContract on ZetaChain to get
 * the actual ZRC-20 addresses for each chain's native tokens.
 * 
 * SystemContract address: 0x239e96c8f17C85c30100AC26F635Ea15f23E9c67 (Testnet)
 * 
 * @param provider - ethers provider connected to ZetaChain
 * @param chainId - The source chain ID to query ZRC-20 for
 * @returns Promise<string> - The ZRC-20 token address
 */
export async function queryZRC20Address(
  provider: any,
  chainId: number
): Promise<string> {
  // TODO: Implement actual on-chain query
  // This would call the SystemContract to get the ZRC-20 address for a given chainId
  
  const SYSTEM_CONTRACT_ADDRESS = '0x239e96c8f17C85c30100AC26F635Ea15f23E9c67'
  
  // SystemContract ABI (simplified)
  const SYSTEM_CONTRACT_ABI = [
    'function gasCoinZRC20ByChainId(uint256 chainId) external view returns (address)'
  ]
  
  try {
    const systemContract = new (await import('ethers')).ethers.Contract(
      SYSTEM_CONTRACT_ADDRESS,
      SYSTEM_CONTRACT_ABI,
      provider
    )
    
    const zrc20Address = await systemContract.gasCoinZRC20ByChainId(chainId)
    return zrc20Address
  } catch (error) {
    console.error(`Failed to query ZRC-20 address for chainId ${chainId}:`, error)
    throw new Error(`Unable to query ZRC-20 address for chainId ${chainId}`)
  }
}
