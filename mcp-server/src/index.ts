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
import { buildTransaction } from './tools/transaction'
import { MCPError } from './types/errors'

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
      {
        name: 'build_transaction',
        description: 'Build unsigned blockchain transaction from intent',
        inputSchema: {
          type: 'object',
          properties: {
            intent: {
              type: 'object',
              required: ['action'],
              properties: {
                action: {
                  type: 'string',
                  enum: ['transfer', 'cross_chain_transfer'],
                  description: 'Type of transaction'
                },
                fromChain: {
                  type: 'string',
                  enum: ['zetachain', 'bsc'],
                  description: 'Source chain'
                },
                toChain: {
                  type: 'string',
                  enum: ['zetachain', 'bsc'],
                  description: 'Target chain'
                },
                fromToken: {
                  type: 'string',
                  description: 'Source token (e.g., ZETA)'
                },
                toToken: {
                  type: 'string',
                  description: 'Target token (e.g., ZETA)'
                },
                amount: {
                  type: 'string',
                  description: 'Amount to transfer'
                },
                recipient: {
                  type: 'string',
                  description: 'Recipient address'
                }
              }
            }
          },
          required: ['intent']
        }
      }
    ]
  })
})

/**
 * POST /api/tools/build_transaction
 * Execute build_transaction tool
 */
app.post('/api/tools/build_transaction', async (req: Request, res: Response) => {
  try {
    const { intent } = req.body

    if (!intent) {
      return res.status(400).json({
        error: {
          code: 1004,
          message: 'Missing intent parameter',
        }
      })
    }

    console.log('\n=== MCP Tool Call: build_transaction ===')
    console.log('Intent:', JSON.stringify(intent, null, 2))

    // Execute pure computation - build transaction
    const transactionRequest = await buildTransaction(intent)
    console.log('✅ Transaction built:', transactionRequest.action)

    // Return result
    res.json(transactionRequest)

  } catch (error: any) {
    console.error('\n❌ Tool execution error:', error)

    // Handle MCP errors
    if (error instanceof MCPError) {
      return res.status(400).json(error.toJSON())
    }

    // Handle unknown errors
    res.status(500).json({
      error: {
        code: 9001,
        message: error.message || 'Tool execution failed',
        details: error,
      }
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
  - build_transaction

🔌 Endpoints:
  - GET  /health
  - GET  /api/tools (list tools)
  - POST /api/tools/build_transaction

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
