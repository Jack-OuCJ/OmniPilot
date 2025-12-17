/**
 * MCP Server - Main entry point
 * Pure tool provider following MCP protocol
 * 
 * Architecture:
 * - This is the Toolbox (Hands): No LLM, only computational tools
 * - Host (Next.js API) decides when to call tools
 * - This server provides tool definitions and executes tool requests
 * - Returns pure computation results, no decision-making
 */

import express, { Request, Response } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { buildEvmTransfer, EVM_TRANSFER_TOOL } from './tools/evm-tools'
import { buildSolanaTransfer, SOL_TRANSFER_TOOL } from './tools/solana-tools'
import { buildZetaTransfer, buildZetaCrossChainTransfer, ZETA_TRANSFER_TOOL, ZETA_CROSS_CHAIN_TRANSFER_TOOL } from './tools/zeta-tools'
import { MCPError } from './types/errors'
import { Intent } from './types'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'OmniPilot MCP Server (Pure Toolbox)' })
})

/**
 * GET /api/tools
 * List available MCP tools with their schemas
 */
app.get('/api/tools', (req: Request, res: Response) => {
  res.json({
    tools: [
      EVM_TRANSFER_TOOL,
      SOL_TRANSFER_TOOL,
      ZETA_TRANSFER_TOOL,
      ZETA_CROSS_CHAIN_TRANSFER_TOOL,
    ]
  })
})

/**
 * POST /api/tools/evm_transfer
 * Build EVM native token transfer transaction
 */
app.post('/api/tools/evm_transfer', async (req: Request, res: Response) => {
  try {
    const { intent } = req.body

    if (!intent) {
      return res.status(400).json({
        error: { code: 1004, message: 'Missing intent parameter' }
      })
    }

    console.log('\n=== MCP Tool Call: evm_transfer ===')
    console.log('Intent:', JSON.stringify(intent, null, 2))

    const transactionData = await buildEvmTransfer(intent)
    
    res.json({
      action: 'TRANSACTION',
      params: transactionData,
      meta: {
        description: `Transfer ${intent.amount} ${intent.fromToken || 'native token'} on ${intent.fromChain} to ${intent.recipient}`,
        intent,
      }
    })
  } catch (error: any) {
    console.error('\n❌ Tool execution error:', error)
    if (error instanceof MCPError) {
      return res.status(400).json(error.toJSON())
    }
    res.status(500).json({
      error: { code: 9001, message: error.message || 'Tool execution failed' }
    })
  }
})

/**
 * POST /api/tools/sol_transfer
 * Build Solana SOL transfer transaction
 */
app.post('/api/tools/sol_transfer', async (req: Request, res: Response) => {
  try {
    const { intent } = req.body

    if (!intent) {
      return res.status(400).json({
        error: { code: 1004, message: 'Missing intent parameter' }
      })
    }

    console.log('\n=== MCP Tool Call: sol_transfer ===')
    console.log('Intent:', JSON.stringify(intent, null, 2))

    const transactionData = await buildSolanaTransfer(intent)
    
    res.json({
      action: 'TRANSACTION',
      params: transactionData,
      meta: {
        description: `Transfer ${intent.amount} SOL to ${intent.recipient}`,
        intent,
      }
    })
  } catch (error: any) {
    console.error('\n❌ Tool execution error:', error)
    if (error instanceof MCPError) {
      return res.status(400).json(error.toJSON())
    }
    res.status(500).json({
      error: { code: 9001, message: error.message || 'Tool execution failed' }
    })
  }
})

/**
 * POST /api/tools/zeta_transfer
 * Build ZetaChain ZETA transfer transaction
 */
app.post('/api/tools/zeta_transfer', async (req: Request, res: Response) => {
  try {
    const { intent } = req.body

    if (!intent) {
      return res.status(400).json({
        error: { code: 1004, message: 'Missing intent parameter' }
      })
    }

    console.log('\n=== MCP Tool Call: zeta_transfer ===')
    console.log('Intent:', JSON.stringify(intent, null, 2))

    const transactionData = await buildZetaTransfer(intent)
    
    res.json({
      action: 'TRANSACTION',
      params: transactionData,
      meta: {
        description: `Transfer ${intent.amount} ZETA on ZetaChain to ${intent.recipient}`,
        intent,
      }
    })
  } catch (error: any) {
    console.error('\n❌ Tool execution error:', error)
    if (error instanceof MCPError) {
      return res.status(400).json(error.toJSON())
    }
    res.status(500).json({
      error: { code: 9001, message: error.message || 'Tool execution failed' }
    })
  }
})

/**
 * POST /api/tools/zeta_cross_chain_transfer
 * Build ZetaChain to BSC cross-chain transfer transaction
 */
app.post('/api/tools/zeta_cross_chain_transfer', async (req: Request, res: Response) => {
  try {
    const { intent } = req.body

    if (!intent) {
      return res.status(400).json({
        error: { code: 1004, message: 'Missing intent parameter' }
      })
    }

    console.log('\n=== MCP Tool Call: zeta_cross_chain_transfer ===')
    console.log('Intent:', JSON.stringify(intent, null, 2))

    const transactionData = await buildZetaCrossChainTransfer(intent)
    
    res.json({
      action: 'TRANSACTION',
      params: transactionData,
      meta: {
        description: `Cross-chain transfer ${intent.amount} ZETA from ZetaChain to ${intent.toChain} (${intent.recipient})`,
        intent,
      }
    })
  } catch (error: any) {
    console.error('\n❌ Tool execution error:', error)
    if (error instanceof MCPError) {
      return res.status(400).json(error.toJSON())
    }
    res.status(500).json({
      error: { code: 9001, message: error.message || 'Tool execution failed' }
    })
  }
})

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   OmniPilot MCP Server (Toolbox)      ║
║   Port: ${PORT}                          ║
║   Environment: ${process.env.NODE_ENV || 'development'}              ║
╚════════════════════════════════════════╝

📦 Available Tools:
  - evm_transfer (EVM chains native token transfer)
  - sol_transfer (Solana SOL transfer)
  - zeta_transfer (ZetaChain ZETA transfer)
  - zeta_cross_chain_transfer (ZetaChain -> BSC)

🔌 Endpoints:
  - GET  /health
  - GET  /api/tools (list tools)
  - POST /api/tools/evm_transfer
  - POST /api/tools/sol_transfer
  - POST /api/tools/zeta_transfer
  - POST /api/tools/zeta_cross_chain_transfer

Note: This is a pure MCP toolbox.
      LLM orchestration happens in the Host (Next.js API).
`)
})

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
  process.exit(1)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
  process.exit(1)
})
