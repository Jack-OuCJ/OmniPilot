// AAVE Protocol Tool
// Provides transaction encoding for AAVE v3 operations

import { ethers } from "ethers";
import {
  AAVE_POOL_FUNCTIONS,
  AAVE_WETH_GATEWAY_FUNCTIONS,
  AaveChainConfig,
  getAaveConfigByChainId,
  getAaveConfigByChainName,
  InterestRateMode,
} from "../config/aave-config";

export interface AaveTransactionRequest {
  to: string;
  data: string;
  value: string;
  description: string;
}

export class AaveProtocol {
  private poolInterface: ethers.utils.Interface;
  private wethGatewayInterface: ethers.utils.Interface;

  constructor() {
    // Initialize interfaces with function signatures
    const poolAbi = AAVE_POOL_FUNCTIONS.map((f) => f.signature);
    const wethGatewayAbi = AAVE_WETH_GATEWAY_FUNCTIONS.map((f) => f.signature);

    this.poolInterface = new ethers.utils.Interface(poolAbi);
    this.wethGatewayInterface = new ethers.utils.Interface(wethGatewayAbi);
  }

  /**
   * Get AAVE config for a specific chain
   */
  getConfig(chainIdOrName: number | string): AaveChainConfig {
    const config =
      typeof chainIdOrName === "number"
        ? getAaveConfigByChainId(chainIdOrName)
        : getAaveConfigByChainName(chainIdOrName);

    if (!config) {
      throw new Error(
        `AAVE configuration not found for chain: ${chainIdOrName}`
      );
    }

    return config;
  }

  /**
   * Supply ERC20 tokens to AAVE
   * @param asset - Token address to supply
   * @param amount - Amount to supply in wei
   * @param onBehalfOf - Address that will receive the aTokens
   * @param chainIdOrName - Chain ID or name
   * @param referralCode - Referral code (optional, default 0)
   */
  encodeSupply(
    asset: string,
    amount: string,
    onBehalfOf: string,
    chainIdOrName: number | string,
    referralCode: number = 0
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.poolInterface.encodeFunctionData("supply", [
      asset,
      amount,
      onBehalfOf,
      referralCode,
    ]);

    return {
      to: config.pool,
      data: calldata,
      value: "0",
      description: `Supply ${ethers.utils.formatUnits(amount, 18)} tokens to AAVE on ${config.chainName}`,
    };
  }

  /**
   * Supply native ETH to AAVE
   * @param amount - Amount of ETH to supply in wei
   * @param onBehalfOf - Address that will receive the aTokens
   * @param chainIdOrName - Chain ID or name
   * @param referralCode - Referral code (optional, default 0)
   */
  encodeSupplyETH(
    amount: string,
    onBehalfOf: string,
    chainIdOrName: number | string,
    referralCode: number = 0
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.wethGatewayInterface.encodeFunctionData(
      "depositETH",
      [config.pool, onBehalfOf, referralCode]
    );

    return {
      to: config.wethGateway,
      data: calldata,
      value: amount,
      description: `Supply ${ethers.utils.formatEther(amount)} ETH to AAVE on ${config.chainName}`,
    };
  }

  /**
   * Withdraw ERC20 tokens from AAVE
   * @param asset - Token address to withdraw
   * @param amount - Amount to withdraw in wei (use ethers.constants.MaxUint256 for max)
   * @param to - Address that will receive the tokens
   * @param chainIdOrName - Chain ID or name
   */
  encodeWithdraw(
    asset: string,
    amount: string,
    to: string,
    chainIdOrName: number | string
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.poolInterface.encodeFunctionData("withdraw", [
      asset,
      amount,
      to,
    ]);

    return {
      to: config.pool,
      data: calldata,
      value: "0",
      description: `Withdraw ${amount === ethers.constants.MaxUint256.toString() ? "all" : ethers.utils.formatUnits(amount, 18)} tokens from AAVE on ${config.chainName}`,
    };
  }

  /**
   * Withdraw native ETH from AAVE
   * @param amount - Amount of ETH to withdraw in wei
   * @param to - Address that will receive the ETH
   * @param chainIdOrName - Chain ID or name
   */
  encodeWithdrawETH(
    amount: string,
    to: string,
    chainIdOrName: number | string
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.wethGatewayInterface.encodeFunctionData(
      "withdrawETH",
      [config.pool, amount, to]
    );

    return {
      to: config.wethGateway,
      data: calldata,
      value: "0",
      description: `Withdraw ${ethers.utils.formatEther(amount)} ETH from AAVE on ${config.chainName}`,
    };
  }

  /**
   * Borrow ERC20 tokens from AAVE
   * @param asset - Token address to borrow
   * @param amount - Amount to borrow in wei
   * @param interestRateMode - 1 for stable, 2 for variable
   * @param onBehalfOf - Address that will receive the debt
   * @param chainIdOrName - Chain ID or name
   * @param referralCode - Referral code (optional, default 0)
   */
  encodeBorrow(
    asset: string,
    amount: string,
    interestRateMode: InterestRateMode,
    onBehalfOf: string,
    chainIdOrName: number | string,
    referralCode: number = 0
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.poolInterface.encodeFunctionData("borrow", [
      asset,
      amount,
      interestRateMode,
      referralCode,
      onBehalfOf,
    ]);

    const rateType = interestRateMode === InterestRateMode.STABLE ? "stable" : "variable";

    return {
      to: config.pool,
      data: calldata,
      value: "0",
      description: `Borrow ${ethers.utils.formatUnits(amount, 18)} tokens from AAVE with ${rateType} rate on ${config.chainName}`,
    };
  }

  /**
   * Borrow native ETH from AAVE
   * @param amount - Amount of ETH to borrow in wei
   * @param interestRateMode - 1 for stable, 2 for variable
   * @param chainIdOrName - Chain ID or name
   * @param referralCode - Referral code (optional, default 0)
   */
  encodeBorrowETH(
    amount: string,
    interestRateMode: InterestRateMode,
    chainIdOrName: number | string,
    referralCode: number = 0
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.wethGatewayInterface.encodeFunctionData("borrowETH", [
      config.pool,
      amount,
      interestRateMode,
      referralCode,
    ]);

    const rateType = interestRateMode === InterestRateMode.STABLE ? "stable" : "variable";

    return {
      to: config.wethGateway,
      data: calldata,
      value: "0",
      description: `Borrow ${ethers.utils.formatEther(amount)} ETH from AAVE with ${rateType} rate on ${config.chainName}`,
    };
  }

  /**
   * Repay ERC20 tokens to AAVE
   * @param asset - Token address to repay
   * @param amount - Amount to repay in wei (use ethers.constants.MaxUint256 for max)
   * @param interestRateMode - 1 for stable, 2 for variable
   * @param onBehalfOf - Address whose debt will be repaid
   * @param chainIdOrName - Chain ID or name
   */
  encodeRepay(
    asset: string,
    amount: string,
    interestRateMode: InterestRateMode,
    onBehalfOf: string,
    chainIdOrName: number | string
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.poolInterface.encodeFunctionData("repay", [
      asset,
      amount,
      interestRateMode,
      onBehalfOf,
    ]);

    const rateType = interestRateMode === InterestRateMode.STABLE ? "stable" : "variable";

    return {
      to: config.pool,
      data: calldata,
      value: "0",
      description: `Repay ${amount === ethers.constants.MaxUint256.toString() ? "all" : ethers.utils.formatUnits(amount, 18)} tokens to AAVE (${rateType} rate) on ${config.chainName}`,
    };
  }

  /**
   * Repay borrowed ETH to AAVE
   * @param amount - Amount of ETH to repay in wei
   * @param interestRateMode - 1 for stable, 2 for variable
   * @param onBehalfOf - Address whose debt will be repaid
   * @param chainIdOrName - Chain ID or name
   */
  encodeRepayETH(
    amount: string,
    interestRateMode: InterestRateMode,
    onBehalfOf: string,
    chainIdOrName: number | string
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.wethGatewayInterface.encodeFunctionData("repayETH", [
      config.pool,
      amount,
      interestRateMode,
      onBehalfOf,
    ]);

    const rateType = interestRateMode === InterestRateMode.STABLE ? "stable" : "variable";

    return {
      to: config.wethGateway,
      data: calldata,
      value: amount,
      description: `Repay ${ethers.utils.formatEther(amount)} ETH to AAVE (${rateType} rate) on ${config.chainName}`,
    };
  }

  /**
   * Encode getUserAccountData call to query user's position
   * @param user - User address to query
   * @param chainIdOrName - Chain ID or name
   */
  encodeGetUserAccountData(
    user: string,
    chainIdOrName: number | string
  ): AaveTransactionRequest {
    const config = this.getConfig(chainIdOrName);
    const calldata = this.poolInterface.encodeFunctionData(
      "getUserAccountData",
      [user]
    );

    return {
      to: config.pool,
      data: calldata,
      value: "0",
      description: `Query user account data for ${user} on ${config.chainName}`,
    };
  }

  /**
   * Get list of available functions for a contract type
   */
  getAvailableFunctions(contractType: "pool" | "wethGateway"): Array<{
    name: string;
    description: string;
    args: string[];
  }> {
    const functions =
      contractType === "pool"
        ? AAVE_POOL_FUNCTIONS
        : AAVE_WETH_GATEWAY_FUNCTIONS;

    return functions.map((f) => ({
      name: f.name,
      description: f.description,
      args: f.args,
    }));
  }
}

// Export a singleton instance
export const aaveProtocol = new AaveProtocol();
