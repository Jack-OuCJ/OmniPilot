/**
 * MCP Server - Main entry point
 * Supports dual transport modes: stdio (for Claude Desktop) and HTTP (for Next.js)
 * 
 * Architecture:
 * - This is the Toolbox (Hands): No LLM, only computational tools
 * - Host (Next.js API or Claude Desktop) decides when to call tools
 * - This server provides tool definitions and executes tool requests
 * - Returns pure computation results, no decision-making
 * 
 * Transport Modes:
 * - stdio: For MCP clients like Claude Desktop (set MCP_TRANSPORT=stdio)
 * - HTTP: For REST API clients like Next.js (default, set MCP_TRANSPORT=http)
 */

import express, { Request, Response } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { 
  CallToolRequestSchema, 
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} from '@modelcontextprotocol/sdk/types.js'
import { buildEvmTransfer, buildErc20ApproveTransaction, buildErc20TransferTransaction, buildDexSwapTransaction } from './tools/evm-tools'
import { buildSolanaTransfer, buildSolanaSplTokenTransfer } from './tools/solana-tools'
import { 
  buildZetaTransfer, 
  buildDepositToZetaChain, 
  buildWithdrawFromZetaChain, 
  buildCrossChainViaZeta,
  buildSmartCrossChainTransfer 
} from './tools/zeta-tools'
import { 
  getProtocolMetadata, 
  buildAaveSupply, 
  buildAaveWithdraw, 
  buildAaveBorrow, 
  buildAaveRepay 
} from './tools/aave-tools'
import { getTokenPrice } from './tools/price-tools'
import { checkZRC20Allowance } from './tools/zrc20-allowance'
import { ALL_TOOLS } from './tools/list'
import { MCPError } from './types/errors'
import { Intent, ToolName, ToolHandler } from './types'

// Load environment variables
dotenv.config()

const TRANSPORT_MODE = process.env.MCP_TRANSPORT || 'http' // 'stdio' or 'http'
const PORT = process.env.PORT || 3001

// Import all tools from centralized list
const TOOLS = ALL_TOOLS

/**
 * Type-safe tool handlers mapping
 * Maps tool names to their implementation functions
 */
const TOOL_HANDLERS: Record<string, ToolHandler | ((args: any) => Promise<any>)> = {
  // EVM operations
  'evm_transfer': buildEvmTransfer,
  'evm_erc20_approve': buildErc20ApproveTransaction,
  'evm_erc20_transfer': buildErc20TransferTransaction,
  'evm_dex_swap': buildDexSwapTransaction,
  
  // Solana operations
  'sol_transfer': buildSolanaTransfer,
  'sol_spl_token_transfer': (args: any) => buildSolanaSplTokenTransfer(args.tokenSymbol, args.recipient, args.amount),
  
  // ZetaChain operations
  'zeta_transfer': buildZetaTransfer,               // Native ZETA transfer on ZetaChain
  'zeta_deposit': buildDepositToZetaChain,          // Scenario 1: Other → ZetaChain
  'zeta_withdraw': buildWithdrawFromZetaChain,      // Scenario 2: ZetaChain → Other
  'zeta_cross_chain': buildCrossChainViaZeta,       // Scenario 3: Other → Other (via ZetaChain)
  'zeta_smart_router': buildSmartCrossChainTransfer, // Smart router (auto-detects)
  
  // AAVE operations
  'aave_get_protocol_metadata': getProtocolMetadata,
  'aave_supply': buildAaveSupply,
  'aave_withdraw': buildAaveWithdraw,
  'aave_borrow': buildAaveBorrow,
  'aave_repay': buildAaveRepay,
  
  // Query operations
  'zrc20_check_allowance': (args: any) => checkZRC20Allowance(args.zrc20TokenAddress, args.userAddress, args.requiredAmount),
  'get_token_price': getTokenPrice,
}

/**
 * Progress callback type for SSE streaming
 */
type ProgressCallback = (event: {
  type: 'progress' | 'log' | 'result' | 'error'
  data: any
}) => void

/**
 * Generate human-readable description for tool execution
 */
function generateToolDescription(toolName: ToolName, args: any): string {
  const descriptions: Record<string, string> = {
    // EVM operations
    'evm_transfer': `Transfer ${args.amount} ${args.fromToken || 'native token'} on ${args.fromChain} to ${args.recipient}`,
    'evm_erc20_approve': `Approve ${args.tokenSymbol || 'token'} for DEX on ${args.chain}`,
    'evm_erc20_transfer': `Transfer ${args.amount} ${args.tokenSymbol} on ${args.chain} to ${args.recipient}`,
    'evm_dex_swap': `Swap ${args.amount} ${args.fromToken} to ${args.toToken} on ${args.chain}`,
    
    // Solana operations
    'sol_transfer': `Transfer ${args.amount} SOL to ${args.recipient}`,
    'sol_spl_token_transfer': `Transfer ${args.amount} ${args.tokenSymbol} (SPL Token) to ${args.recipient}`,
    
    // ZetaChain operations
    'zeta_transfer': `Transfer ${args.amount} ZETA on ZetaChain to ${args.recipient}`,
    'zeta_deposit': `Deposit ${args.amount} from ${args.fromChain} to ZetaChain (${args.recipient})`,
    'zeta_withdraw': `Withdraw ${args.amount} from ZetaChain to ${args.toChain} (${args.recipient})`,
    'zeta_cross_chain': `Cross-chain transfer ${args.amount} from ${args.fromChain} to ${args.toChain} (${args.recipient})`,
    'zeta_smart_router': `Smart route ${args.amount} from ${args.fromChain || 'source'} to ${args.toChain || 'target'} (${args.recipient})`,
    
    // AAVE operations
    'aave_supply': `Supply ${args.amount} ${args.asset} to AAVE on ${args.chain}`,
    'aave_withdraw': `Withdraw ${args.amount} ${args.asset} from AAVE on ${args.chain}`,
    'aave_borrow': `Borrow ${args.amount} ${args.asset} from AAVE on ${args.chain} (${args.interestRateMode} rate)`,
    'aave_repay': `Repay ${args.amount} ${args.asset} to AAVE on ${args.chain} (${args.interestRateMode} rate)`,
  }
  return descriptions[toolName] || `Execute ${toolName}`
}

/**
 * Execute tool based on name and arguments
 * Now supports optional progress callback for SSE streaming
 * Uses type-safe handler mapping for better maintainability
 */
async function executeTool(
  toolName: string, 
  args: any, // Accept any type of arguments (Intent or query tool args)
  onProgress?: ProgressCallback
) {
  console.log(`\n=== MCP Tool Call: ${toolName} ===`)
  console.log('Arguments:', JSON.stringify(args, null, 2))

  // Send initial progress
  onProgress?.({ type: 'progress', data: { status: 'started', toolName } })

  try {
    // Handle query tools (non-transaction tools)
    if (toolName === 'get_token_price') {
      const result = await getTokenPrice(args)
      onProgress?.({ type: 'result', data: result })
      return result
    }
    
    if (toolName === 'zrc20_check_allowance') {
      const result = await checkZRC20Allowance(args.zrc20TokenAddress, args.userAddress, args.requiredAmount)
      onProgress?.({ type: 'result', data: result })
      return result
    }
    
    if (toolName === 'aave_get_protocol_metadata') {
      const result = await getProtocolMetadata(args)
      onProgress?.({ type: 'result', data: result })
      return result
    }
    
    // Type-safe handler lookup for transaction tools
    const handler = TOOL_HANDLERS[toolName as ToolName]
    if (!handler) {
      throw new Error(`Unknown tool: ${toolName}. Available tools: ${Object.keys(TOOL_HANDLERS).join(', ')}, get_token_price`)
    }

    // Get tool-specific log message
    const logMessages: Record<string, string> = {
      // EVM operations
      'evm_transfer': 'Building EVM transfer transaction...',
      'evm_erc20_approve': 'Building ERC20 approve transaction...',
      'evm_erc20_transfer': 'Building ERC20 transfer transaction...',
      'evm_dex_swap': 'Building DEX swap transaction...',
      
      // Solana operations
      'sol_transfer': 'Building Solana transfer transaction...',
      'sol_spl_token_transfer': 'Building Solana SPL Token transfer transaction...',
      
      // ZetaChain operations
      'zeta_transfer': 'Building ZetaChain native transfer transaction...',
      'zeta_deposit': 'Building deposit to ZetaChain transaction...',
      'zeta_withdraw': 'Building withdraw from ZetaChain transaction...',
      'zeta_cross_chain': 'Building cross-chain transfer via ZetaChain...',
      'zeta_smart_router': 'Smart routing cross-chain transfer...',
      
      // AAVE operations
      'aave_supply': 'Building AAVE supply transaction...',
      'aave_withdraw': 'Building AAVE withdraw transaction...',
      'aave_borrow': 'Building AAVE borrow transaction...',
      'aave_repay': 'Building AAVE repay transaction...',
    }
    onProgress?.({ type: 'log', data: { message: logMessages[toolName] || `Building ${toolName} transaction...` } })

    // Execute the handler with direct args (no intent wrapper)
    const transactionData = await handler(args)

    // Generate description based on tool type
    const description = generateToolDescription(toolName as ToolName, args)

    const result = {
      action: 'TRANSACTION',
      params: transactionData,
      meta: {
        description,
        intent: args,  // Keep original args for reference in meta
      }
    }

    // Send final result
    onProgress?.({ type: 'progress', data: { status: 'completed' } })

    return result
  } catch (error: any) {
    // Send error through callback if available
    onProgress?.({ type: 'error', data: { message: error.message } })
    throw error
  }
}

// ============================================================================
// STDIO Mode (for Claude Desktop / MCP Clients)
// ============================================================================
async function startStdioMode() {
  console.log('🔌 Starting MCP Server in STDIO mode...')

  const server = new Server(
    {
      name: 'omnipilot-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  )

  // Handle tool listing
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: TOOLS
    }
  })

  // Handle tool execution
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      const { name, arguments: args } = request.params
      
      const result = await executeTool(name, args || {})
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2)
          }
        ]
      }
    } catch (error: any) {
      console.error('❌ Tool execution error:', error)
      
      if (error instanceof MCPError) {
        throw new McpError(ErrorCode.InternalError, error.message)
      }
      
      throw new McpError(
        ErrorCode.InternalError,
        error.message || 'Tool execution failed'
      )
    }
  })

  // Connect via stdio
  const transport = new StdioServerTransport()
  await server.connect(transport)

  console.log('✅ MCP Server running in STDIO mode')
  console.log('📦 Available tools:', TOOLS.map(t => t.name).join(', '))
}

// ============================================================================
// HTTP Mode (for Next.js / REST API Clients)
// ============================================================================

// ============================================================================
// HTTP Mode (for Next.js / REST API Clients)
// ============================================================================
async function startHttpMode() {
  console.log('🌐 Starting MCP Server in HTTP mode...')

  const app = express()
  
  // Middleware
  app.use(cors())
  app.use(express.json())

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'OmniPilot MCP Server (HTTP Mode)' })
  })

  /**
   * GET /api/tools
   * List available MCP tools with their schemas
   */
  app.get('/api/tools', (req: Request, res: Response) => {
    res.json({
      tools: TOOLS
    })
  })

  /**
   * POST /api/tools/:toolName
   * Execute any tool dynamically with SSE streaming
   * All tools now accept direct parameters (no intent wrapping)
   */
  app.post('/api/tools/:toolName', async (req: Request, res: Response) => {
    try {
      const { toolName } = req.params
      const toolArgs = req.body  // Direct parameters, no intent wrapping

      // Set SSE headers
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      res.setHeader('X-Accel-Buffering', 'no') // Disable nginx buffering

      // Helper function to send SSE events
      const sendEvent = (event: string, data: any) => {
        res.write(`event: ${event}\n`)
        res.write(`data: ${JSON.stringify(data)}\n\n`)
      }

      // Execute tool with progress callback
      const result = await executeTool(toolName, toolArgs, ({ type, data }) => {
        sendEvent(type, data)
      })

      // Send final result
      sendEvent('result', result)
      
      // Close the connection
      res.end()

    } catch (error: any) {
      console.error('\n❌ Tool execution error:', error)
      
      // Send error event
      res.write(`event: error\n`)
      if (error instanceof MCPError) {
        res.write(`data: ${JSON.stringify(error.toJSON())}\n\n`)
      } else {
        res.write(`data: ${JSON.stringify({
          error: { code: 9001, message: error.message || 'Tool execution failed' }
        })}\n\n`)
      }
      
      res.end()
    }
  })

  // Start HTTP server
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   OmniPilot MCP Server (HTTP Mode)    ║
║   Port: ${PORT}                          ║
║   Environment: ${process.env.NODE_ENV || 'development'}              ║
╚════════════════════════════════════════╝

📦 Available Tools:
  ${TOOLS.map(t => `- ${t.name}`).join('\n  ')}

🔌 Endpoints:
  - GET  /health
  - GET  /api/tools (list tools)
  - POST /api/tools/:toolName (execute tool)

Note: This is a pure MCP toolbox.
      LLM orchestration happens in the Host (Next.js API).
`)
  })
}

// ============================================================================
// Main Entry Point
// ============================================================================
async function main() {
  if (TRANSPORT_MODE === 'stdio') {
    await startStdioMode()
  } else {
    await startHttpMode()
  }
}

main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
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
