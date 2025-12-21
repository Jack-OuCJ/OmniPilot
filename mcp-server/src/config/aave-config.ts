// AAVE v3 Protocol Configuration for MCP Server
// Contains contract addresses and function signatures for multiple chains

export interface AaveChainConfig {
  chainId: number;
  chainName: string;
  pool: string;
  wethGateway: string;
  poolDataProvider: string;
  aaveOracle: string;
}

// AAVE v3 Pool contract functions (simplified for MCP)
export const AAVE_POOL_FUNCTIONS = [
  {
    name: "supply",
    description: "Supply assets to the pool to earn interest",
    args: ["asset", "amount", "onBehalfOf", "referralCode"],
    signature: "function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)",
  },
  {
    name: "withdraw",
    description: "Withdraw supplied assets from the pool",
    args: ["asset", "amount", "to"],
    signature: "function withdraw(address asset, uint256 amount, address to) returns (uint256)",
  },
  {
    name: "borrow",
    description: "Borrow assets from the pool",
    args: ["asset", "amount", "interestRateMode", "referralCode", "onBehalfOf"],
    signature: "function borrow(address asset, uint256 amount, uint256 interestRateMode, uint16 referralCode, address onBehalfOf)",
  },
  {
    name: "repay",
    description: "Repay borrowed assets",
    args: ["asset", "amount", "interestRateMode", "onBehalfOf"],
    signature: "function repay(address asset, uint256 amount, uint256 interestRateMode, address onBehalfOf) returns (uint256)",
  },
];

// WETH Gateway functions for native ETH operations
export const AAVE_WETH_GATEWAY_FUNCTIONS = [
  {
    name: "depositETH",
    description: "Deposit native ETH to the pool",
    args: ["pool", "onBehalfOf", "referralCode"],
    signature: "function depositETH(address pool, address onBehalfOf, uint16 referralCode) payable",
  },
  {
    name: "withdrawETH",
    description: "Withdraw native ETH from the pool",
    args: ["pool", "amount", "to"],
    signature: "function withdrawETH(address pool, uint256 amount, address to)",
  },
  {
    name: "borrowETH",
    description: "Borrow native ETH from the pool",
    args: ["pool", "amount", "interestRateMode", "referralCode"],
    signature: "function borrowETH(address pool, uint256 amount, uint256 interestRateMode, uint16 referralCode)",
  },
  {
    name: "repayETH",
    description: "Repay borrowed ETH",
    args: ["pool", "amount", "interestRateMode", "onBehalfOf"],
    signature: "function repayETH(address pool, uint256 amount, uint256 interestRateMode, address onBehalfOf) payable",
  },
];

// AAVE v3 deployed addresses for multiple chains
export const AAVE_CONFIGS: Record<string, AaveChainConfig> = {
  ethereum: {
    chainId: 1,
    chainName: "Ethereum",
    pool: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
    wethGateway: "0xd01607c3C5eCABa394D8be377a08590149325722",
    poolDataProvider: "0x0a16f2FCC0D44FaE41cc54e079281D84A363bECD",
    aaveOracle: "0x54586bE62E3c3580375aE3723C145253060Ca0C2",
  },
  arbitrum: {
    chainId: 42161,
    chainName: "Arbitrum",
    pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
    wethGateway: "0xC09e69E79106861dF5d289dA88349f10e2dc6b5C",
    poolDataProvider: "0xd8c8FCc4E2E5E1dC2B1F65e2AE93a062DdB1cC96",
    aaveOracle: "0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7",
  },
  polygon: {
    chainId: 137,
    chainName: "Polygon",
    pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
    wethGateway: "0xD91BcAe904Ab82f59c68DC34ae31E3a7C3be95dd",
    poolDataProvider: "0x9e1f3A084b30B25C3E56061F84f8beEA1b0CC30C",
    aaveOracle: "0xb023e699F5a33916Ea823A16485e259257cA8Bd1",
  },
  optimism: {
    chainId: 10,
    chainName: "Optimism",
    pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
    wethGateway: "0xd01607c3C5eCABa394D8be377a08590149325722",
    poolDataProvider: "0xd8c8FCc4E2E5E1dC2B1F65e2AE93a062DdB1cC96",
    aaveOracle: "0xD81eb3728a631871a7eBBaD631b5f424909f0c77",
  },
  base: {
    chainId: 8453,
    chainName: "Base",
    pool: "0xA238Dd80C259a72e81d7e4664a9801593F98d1c5",
    wethGateway: "0x8Be473dCfA93132658821E67CbEB684ec8Ea2E74",
    poolDataProvider: "0x43955b0899Ab7232E3a454cf84AedD22Ad46FD33",
    aaveOracle: "0x2Cc0Fc26eD4563A5ce5e8bdcfe1A2878676Ae156",
  },
  avalanche: {
    chainId: 43114,
    chainName: "Avalanche",
    pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
    wethGateway: "0x6F143FE2F7B02424ad3CaD1593D6f36c0Aab69d7",
    poolDataProvider: "0xED9Fa6a8D39BbCD85F77B90a6e24ce9D8F995f88",
    aaveOracle: "0xEBd36016B3eD09D4693Ed4251c67Bd858c3c7C9C",
  },
  bnb: {
    chainId: 56,
    chainName: "BNB Chain",
    pool: "0x6807dc923806fE8Fd134338EABCA509979a7e0cB",
    wethGateway: "0x23f0D97f2fF933146C2AFFf31FA6BFe3e452B53D",
    poolDataProvider: "0xFc7bD35f6F2B04F59CAa39f8e06E2F2f68AEeB66",
    aaveOracle: "0x39bc1bE8Ae7A1789E27d6Ce8Cb9703Cf0ca4f9d0",
  },
  scroll: {
    chainId: 534352,
    chainName: "Scroll",
    pool: "0x11fCfe756c05AD438e312a7fd934381537D3cFfe",
    wethGateway: "0x71f0CFb9c93E0F6B89d4d38FE851F4ba3BE3D14f",
    poolDataProvider: "0x0Ac8FAC7a83a73ec52c95AE3Ee9f24FD4Ad4B3A9",
    aaveOracle: "0x33E6a26cEB0A1a5E37Ea882e51C8dEa4B0CB73f8",
  },
  zksync: {
    chainId: 324,
    chainName: "ZKsync Era",
    pool: "0x6f26E72D82a0Ff71dA8064D5EdF83ac7DCf0e59f",
    wethGateway: "0xdA5Cf2C4Bb97E4F41C60Efe9Bb1d7AaE0E34EFC7",
    poolDataProvider: "0x3e5DF0a8B3D5B61e5E3d33Bd1FD5CC73b4Af4f3a",
    aaveOracle: "0x78C01D6fB4d66a9BC4C84DFDb1A38BdD8048d68c",
  },
  gnosis: {
    chainId: 100,
    chainName: "Gnosis",
    pool: "0xb50201558B00496A145fE76f7424749556E326D8",
    wethGateway: "0xE6b954E8DBF1A4d0f4B8Bc5b97C0Cd9c5F0c4C9d",
    poolDataProvider: "0x501B4c19dd9C2e06E94dA7b6D5Ed4ddA013EC741",
    aaveOracle: "0x16d4E9Cc6e6Ed9A7C8d1EdEF0c76a0F1E47B96C1",
  },
};

// Interest rate modes
export enum InterestRateMode {
  NONE = 0,
  STABLE = 1,
  VARIABLE = 2,
}

// Helper functions
export function getAaveConfigByChainName(chainName: string): AaveChainConfig | undefined {
  return AAVE_CONFIGS[chainName.toLowerCase()];
}

// Common ERC20 token addresses for each chain
export const CHAIN_TOKENS: Record<string, Record<string, string>> = {
  ethereum: {
    WETH: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    DAI: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
    WBTC: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
  },
  arbitrum: {
    WETH: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1",
    USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
    USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    DAI: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1",
    WBTC: "0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f",
  },
  polygon: {
    WETH: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619",
    USDC: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
    USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    DAI: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063",
    WBTC: "0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6",
  },
  optimism: {
    WETH: "0x4200000000000000000000000000000000000006",
    USDC: "0x7F5c764cBc14f9669B88837ca1490cCa17c31607",
    USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    DAI: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1",
    WBTC: "0x68f180fcCe6836688e9084f035309E29Bf0A2095",
  },
  base: {
    WETH: "0x4200000000000000000000000000000000000006",
    USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    DAI: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",
  },
  avalanche: {
    WAVAX: "0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7",
    WETH: "0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB",
    USDC: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E",
    USDT: "0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7",
    DAI: "0xd586E7F844cEa2F87f50152665BCbc2C279D8d70",
    WBTC: "0x50b7545627a5162F82A992c33b87aDc75187B218",
  },
  bnb: {
    WBNB: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
    WETH: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8",
    USDC: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
    USDT: "0x55d398326f99059fF775485246999027B3197955",
    DAI: "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3",
    BTCB: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c",
  },
  scroll: {
    WETH: "0x5300000000000000000000000000000000000004",
    USDC: "0x06eFdBFf2a14a7c8E15944D1F4A48F9F95F663A4",
    USDT: "0xf55BEC9cafDbE8730f096Aa55dad6D22d44099Df",
  },
  zksync: {
    WETH: "0x5AEa5775959fBC2557Cc8789bC1bf90A239D9a91",
    USDC: "0x3355df6D4c9C3035724Fd0e3914dE96A5a83aaf4",
    USDT: "0x493257fD37EDB34451f62EDf8D2a0C418852bA4C",
  },
  gnosis: {
    WETH: "0x6A023CCd1ff6F2045C3309768eAd9E68F978f6e1",
    USDC: "0xDDAfbb505ad214D7b80b1f830fcCc89B60fb7A83",
    USDT: "0x4ECaBa5870353805a9F068101A40E0f32ed605C6",
    DAI: "0xe91D153E0b41518A2Ce8Dd3D7944Fa863463a97d",
    WBTC: "0x8e5bBbb09Ed1ebdE8674Cda39A0c169401db4252",
  },
};

// Helper function to get token address by symbol and chain
export function getTokenAddress(chain: string, symbol: string): string | undefined {
  const chainTokens = CHAIN_TOKENS[chain.toLowerCase()];
  if (!chainTokens) return undefined;
  
  const upperSymbol = symbol.toUpperCase();
  return chainTokens[upperSymbol];
}

// Helper function to get WETH/native wrapped token address
export function getWrappedNativeToken(chain: string): string | undefined {
  const chainTokens = CHAIN_TOKENS[chain.toLowerCase()];
  if (!chainTokens) return undefined;
  
  // Different chains have different native token names
  return chainTokens.WETH || chainTokens.WBNB || chainTokens.WAVAX;
}

// AAVE aTokens (Interest bearing tokens) addresses
export const AAVE_ATOKENS: Record<string, Record<string, string>> = {
  ethereum: {
    WETH: "0x4d5F47FA6A74757f35C14fD3a6Ef8E3C9BC514E8", // aEthWETH
  }
};

export function getATokenAddress(chain: string, symbol: string): string | undefined {
  const chainTokens = AAVE_ATOKENS[chain.toLowerCase()];
  if (!chainTokens) return undefined;
  return chainTokens[symbol.toUpperCase()];
}
