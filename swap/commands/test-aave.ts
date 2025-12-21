// AAVE Protocol CLI Command
// Test AAVE protocol integration

import { Command } from "commander";
import { ethers } from "ethers";
import { aaveProtocol } from "../tools/aave-protocol";
import { InterestRateMode } from "../config/aave-config";

const testAave = new Command("test-aave")
  .description("Test AAVE protocol integration")
  .option("-c, --chain <name>", "Chain name (ethereum, arbitrum, polygon, etc.)", "ethereum")
  .option("-a, --action <type>", "Action type (supply, borrow, withdraw, repay)", "supply")
  .option("--asset <address>", "Asset address (use 'ETH' for native ETH)")
  .option("--amount <value>", "Amount in ether units", "0.1")
  .option("--user <address>", "User address", ethers.constants.AddressZero)
  .option("--rate <mode>", "Interest rate mode (stable, variable)", "variable")
  .action(async (opts) => {
    try {
      console.log("\n=== AAVE Protocol Test ===");
      console.log(`Chain: ${opts.chain}`);
      console.log(`Action: ${opts.action}`);
      console.log(`Asset: ${opts.asset || "ETH"}`);
      console.log(`Amount: ${opts.amount}`);
      console.log(`User: ${opts.user}`);

      // Get config for the chain
      const config = aaveProtocol.getConfig(opts.chain);
      console.log(`\nChain Config:`);
      console.log(`  Pool: ${config.pool}`);
      console.log(`  WETH Gateway: ${config.wethGateway}`);
      console.log(`  Data Provider: ${config.poolDataProvider}`);

      const amount = ethers.utils.parseEther(opts.amount);
      const isNativeETH = !opts.asset || opts.asset.toUpperCase() === "ETH";
      let txRequest;

      switch (opts.action.toLowerCase()) {
        case "supply":
          if (isNativeETH) {
            txRequest = aaveProtocol.encodeSupplyETH(
              amount.toString(),
              opts.user,
              opts.chain
            );
          } else {
            txRequest = aaveProtocol.encodeSupply(
              opts.asset,
              amount.toString(),
              opts.user,
              opts.chain
            );
          }
          break;

        case "withdraw":
          if (isNativeETH) {
            txRequest = aaveProtocol.encodeWithdrawETH(
              amount.toString(),
              opts.user,
              opts.chain
            );
          } else {
            txRequest = aaveProtocol.encodeWithdraw(
              opts.asset,
              amount.toString(),
              opts.user,
              opts.chain
            );
          }
          break;

        case "borrow":
          const borrowRateMode =
            opts.rate.toLowerCase() === "stable"
              ? InterestRateMode.STABLE
              : InterestRateMode.VARIABLE;
          
          if (isNativeETH) {
            txRequest = aaveProtocol.encodeBorrowETH(
              amount.toString(),
              borrowRateMode,
              opts.chain
            );
          } else {
            txRequest = aaveProtocol.encodeBorrow(
              opts.asset,
              amount.toString(),
              borrowRateMode,
              opts.user,
              opts.chain
            );
          }
          break;

        case "repay":
          const repayRateMode =
            opts.rate.toLowerCase() === "stable"
              ? InterestRateMode.STABLE
              : InterestRateMode.VARIABLE;
          
          if (isNativeETH) {
            txRequest = aaveProtocol.encodeRepayETH(
              amount.toString(),
              repayRateMode,
              opts.user,
              opts.chain
            );
          } else {
            txRequest = aaveProtocol.encodeRepay(
              opts.asset,
              amount.toString(),
              repayRateMode,
              opts.user,
              opts.chain
            );
          }
          break;

        case "account":
          txRequest = aaveProtocol.encodeGetUserAccountData(
            opts.user,
            opts.chain
          );
          break;

        default:
          throw new Error(`Unknown action: ${opts.action}`);
      }

      console.log(`\n=== Transaction Request ===`);
      console.log(`Description: ${txRequest.description}`);
      console.log(`To: ${txRequest.to}`);
      console.log(`Value: ${txRequest.value}`);
      console.log(`Data: ${txRequest.data.substring(0, 66)}...`);

      console.log(`\n=== Available Functions ===`);
      console.log("\nPool Functions:");
      aaveProtocol.getAvailableFunctions("pool").forEach((f) => {
        console.log(`  - ${f.name}: ${f.description}`);
        console.log(`    Args: ${f.args.join(", ")}`);
      });

      console.log("\nWETH Gateway Functions:");
      aaveProtocol.getAvailableFunctions("wethGateway").forEach((f) => {
        console.log(`  - ${f.name}: ${f.description}`);
        console.log(`    Args: ${f.args.join(", ")}`);
      });

      console.log("\n✅ Test completed successfully!");
    } catch (error) {
      console.error("\n❌ Error:", error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

export { testAave };
