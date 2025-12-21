export interface AaveChainConfig {
    chainId: number;
    chainName: string;
    pool: string;
    wethGateway: string;
    poolDataProvider: string;
    aaveOracle: string;
}
export declare const AAVE_POOL_FUNCTIONS: {
    name: string;
    description: string;
    args: string[];
    signature: string;
}[];
export declare const AAVE_WETH_GATEWAY_FUNCTIONS: {
    name: string;
    description: string;
    args: string[];
    signature: string;
}[];
export declare const AAVE_CONFIGS: Record<string, AaveChainConfig>;
export declare enum InterestRateMode {
    NONE = 0,
    STABLE = 1,
    VARIABLE = 2
}
export declare function getAaveConfigByChainId(chainId: number): AaveChainConfig | undefined;
export declare function getAaveConfigByChainName(chainName: string): AaveChainConfig | undefined;
export declare const COMMON_TOKENS: {
    WETH: string;
    USDC: string;
    USDT: string;
    DAI: string;
    WBTC: string;
    LINK: string;
    AAVE: string;
};
//# sourceMappingURL=aave-config.d.ts.map