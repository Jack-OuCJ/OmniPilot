#!/usr/bin/env npx tsx

import { Command } from "commander";
import { deploy } from "./deploy";
import { testAave } from "./test-aave";

const program = new Command()
  .addCommand(deploy)
  .addCommand(testAave);

program.parse();
