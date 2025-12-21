"use strict";
// AAVE v3 Protocol Configuration
// Contains contract addresses and function signatures for multiple chains
Object.defineProperty(exports, "__esModule", { value: true });
exports.COMMON_TOKENS = exports.InterestRateMode = exports.AAVE_CONFIGS = exports.AAVE_WETH_GATEWAY_FUNCTIONS = exports.AAVE_POOL_FUNCTIONS = void 0;
exports.getAaveConfigByChainId = getAaveConfigByChainId;
exports.getAaveConfigByChainName = getAaveConfigByChainName;
// AAVE v3 Pool contract functions (simplified for MCP)
exports.AAVE_POOL_FUNCTIONS = [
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
    {
        name: "getUserAccountData",
        description: "Get user account data including collateral and debt",
        args: ["user"],
        signature: "function getUserAccountData(address user) view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)",
    },
];
// WETH Gateway functions for native ETH operations
exports.AAVE_WETH_GATEWAY_FUNCTIONS = [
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
exports.AAVE_CONFIGS = {
    // Ethereum Mainnet
    ethereum: {
        chainId: 1,
        chainName: "Ethereum",
        pool: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
        wethGateway: "0xd01607c3C5eCABa394D8be377a08590149325722",
        poolDataProvider: "0x0a16f2FCC0D44FaE41cc54e079281D84A363bECD",
        aaveOracle: "0x54586bE62E3c3580375aE3723C145253060Ca0C2",
    },
    // Arbitrum
    arbitrum: {
        chainId: 42161,
        chainName: "Arbitrum",
        pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
        wethGateway: "0xC09e69E79106861dF5d289dA88349f10e2dc6b5C",
        poolDataProvider: "0xd8c8FCc4E2E5E1dC2B1F65e2AE93a062DdB1cC96",
        aaveOracle: "0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7",
    },
    // Polygon
    polygon: {
        chainId: 137,
        chainName: "Polygon",
        pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
        wethGateway: "0xD91BcAe904Ab82f59c68DC34ae31E3a7C3be95dd",
        poolDataProvider: "0x9e1f3A084b30B25C3E56061F84f8beEA1b0CC30C",
        aaveOracle: "0xb023e699F5a33916Ea823A16485e259257cA8Bd1",
    },
    // Optimism
    optimism: {
        chainId: 10,
        chainName: "Optimism",
        pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
        wethGateway: "0xd01607c3C5eCABa394D8be377a08590149325722",
        poolDataProvider: "0xd8c8FCc4E2E5E1dC2B1F65e2AE93a062DdB1cC96",
        aaveOracle: "0xD81eb3728a631871a7eBBaD631b5f424909f0c77",
    },
    // Base
    base: {
        chainId: 8453,
        chainName: "Base",
        pool: "0xA238Dd80C259a72e81d7e4664a9801593F98d1c5",
        wethGateway: "0x8Be473dCfA93132658821E67CbEB684ec8Ea2E74",
        poolDataProvider: "0x43955b0899Ab7232E3a454cf84AedD22Ad46FD33",
        aaveOracle: "0x2Cc0Fc26eD4563A5ce5e8bdcfe1A2878676Ae156",
    },
    // Avalanche
    avalanche: {
        chainId: 43114,
        chainName: "Avalanche",
        pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
        wethGateway: "0x6F143FE2F7B02424ad3CaD1593D6f36c0Aab69d7",
        poolDataProvider: "0xED9Fa6a8D39BbCD85F77B90a6e24ce9D8F995f88",
        aaveOracle: "0xEBd36016B3eD09D4693Ed4251c67Bd858c3c7C9C",
    },
    // BNB Chain
    bnb: {
        chainId: 56,
        chainName: "BNB Chain",
        pool: "0x6807dc923806fE8Fd134338EABCA509979a7e0cB",
        wethGateway: "0x23f0D97f2fF933146C2AFFf31FA6BFe3e452B53D",
        poolDataProvider: "0xFc7bD35f6F2B04F59CAa39f8e06E2F2f68AEeB66",
        aaveOracle: "0x39bc1bE8Ae7A1789E27d6Ce8Cb9703Cf0ca4f9d0",
    },
    // Scroll
    scroll: {
        chainId: 534352,
        chainName: "Scroll",
        pool: "0x11fCfe756c05AD438e312a7fd934381537D3cFfe",
        wethGateway: "0x71f0CFb9c93E0F6B89d4d38FE851F4ba3BE3D14f",
        poolDataProvider: "0x0Ac8FAC7a83a73ec52c95AE3Ee9f24FD4Ad4B3A9",
        aaveOracle: "0x33E6a26cEB0A1a5E37Ea882e51C8dEa4B0CB73f8",
    },
    // ZKsync Era
    zksync: {
        chainId: 324,
        chainName: "ZKsync Era",
        pool: "0x6f26E72D82a0Ff71dA8064D5EdF83ac7DCf0e59f",
        wethGateway: "0xdA5Cf2C4Bb97E4F41C60Efe9Bb1d7AaE0E34EFC7",
        poolDataProvider: "0x3e5DF0a8B3D5B61e5E3d33Bd1FD5CC73b4Af4f3a",
        aaveOracle: "0x78C01D6fB4d66a9BC4C84DFDb1A38BdD8048d68c",
    },
    // Gnosis
    gnosis: {
        chainId: 100,
        chainName: "Gnosis",
        pool: "0xb50201558B00496A145fE76f7424749556E326D8",
        wethGateway: "0xE6b954E8DBF1A4d0f4B8Bc5b97C0Cd9c5F0c4C9d",
        poolDataProvider: "0x501B4c19dd9C2e06E94dA7b6D5Ed4ddA013EC741",
        aaveOracle: "0x16d4E9Cc6e6Ed9A7C8d1EdEF0c76a0F1E47B96C1",
    },
};
// Interest rate modes for borrowing
var InterestRateMode;
(function (InterestRateMode) {
    InterestRateMode[InterestRateMode["NONE"] = 0] = "NONE";
    InterestRateMode[InterestRateMode["STABLE"] = 1] = "STABLE";
    InterestRateMode[InterestRateMode["VARIABLE"] = 2] = "VARIABLE";
})(InterestRateMode || (exports.InterestRateMode = InterestRateMode = {}));
// Helper function to get config by chain ID
function getAaveConfigByChainId(chainId) {
    return Object.values(exports.AAVE_CONFIGS).find((config) => config.chainId === chainId);
}
// Helper function to get config by chain name
function getAaveConfigByChainName(chainName) {
    const normalizedName = chainName.toLowerCase();
    return exports.AAVE_CONFIGS[normalizedName];
}
// Common ERC20 token addresses for AAVE markets (Ethereum Mainnet)
exports.COMMON_TOKENS = {
    WETH: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    DAI: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
    WBTC: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
    LINK: "0x514910771AF9Ca656af840dff83E8264EcF986CA",
    AAVE: "0x7Fc66500c84A76Ad7e9c93437bFc5Ac33E2DDaE9",
};
//# sourceMappingURL=aave-config.js.map