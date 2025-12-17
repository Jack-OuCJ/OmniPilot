/**
 * OmniPilot - API Route (MCP Host)
 * The Host manages the LLM and orchestrates MCP tool calls
 * 
 * Architecture:
 * - This is the Host (Brain): Holds Qwen LLM, manages conversation context
 * - MCP Server is the Toolbox (Hands): Provides tools, executes computations
 * - LLM decides when to call which tool
 * - MCP Server responds with pure computation results
 */

import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { Intent } from '@/types/intent'
import { SYSTEM_PROMPT, buildUserPrompt } from '@/config/prompts'

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:3001'

// Initialize Qwen client
const qwenClient = new OpenAI({
  apiKey: process.env.QWEN_API_KEY!,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1'
})

const QWEN_MODEL = process.env.QWEN_MODEL || 'qwen-max'

/**
 * Discover available tools from MCP Server
 */
async function discoverMCPTools() {
  try {
    const response = await fetch(`${MCP_SERVER_URL}/api/tools`)
    if (!response.ok) {
      throw new Error('Failed to discover MCP tools')
    }
    const data = await response.json()
    return data.tools
  } catch (error) {
    console.error('⚠️ Failed to discover MCP tools:', error)
    return []
  }
}

/**
 * Parse user intent using Qwen LLM
 */
async function parseIntentWithLLM(userInput: string, currentChain?: string): Promise<Intent> {
  console.log('🧠 Parsing intent with Qwen...')
  
  const userPrompt = buildUserPrompt(userInput, currentChain)
  
  const completion = await qwenClient.chat.completions.create({
    model: QWEN_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
  })

  const content = completion.choices[0]?.message?.content
  if (!content) {
    throw new Error('LLM returned empty response')
  }

  console.log('✅ LLM response:', content)

  // Parse JSON from response
  const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/) || 
                   content.match(/(\{[\s\S]*\})/)
  
  let intent: Intent
  if (jsonMatch) {
    intent = JSON.parse(jsonMatch[1])
  } else {
    intent = JSON.parse(content)
  }

  return intent
}

/**
 * Call MCP Server tool to build transaction
 * Routes to the appropriate tool based on intent
 */
async function callMCPTool(intent: Intent) {
  // Determine which MCP tool to call based on intent
  let toolName: string
  
  // Detect chain type
  const fromChain = intent.fromChain?.toLowerCase()
  const toChain = intent.toChain?.toLowerCase()
  const action = intent.action

  console.log(`\n🔍 Routing intent:`, { action, fromChain, toChain })

  // Route to appropriate tool
  if (action === 'cross_chain_transfer' && fromChain === 'zetachain' && toChain === 'bsc') {
    // ZetaChain cross-chain transfer
    toolName = 'zeta_cross_chain_transfer'
  } else if (action === 'transfer' && fromChain === 'zetachain') {
    // ZetaChain native transfer
    toolName = 'zeta_transfer'
  } else if (action === 'transfer' && fromChain === 'solana') {
    // Solana SOL transfer
    toolName = 'sol_transfer'
  } else if (action === 'transfer' && fromChain) {
    // EVM chain transfer (ethereum, bsc, polygon, etc.)
    toolName = 'evm_transfer'
  } else {
    throw new Error(`Cannot determine MCP tool for action: ${action}, chain: ${fromChain} -> ${toChain}`)
  }

  console.log(`🔧 Calling MCP tool: ${toolName}`)

  const response = await fetch(`${MCP_SERVER_URL}/api/tools/${toolName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ intent }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(`MCP tool ${toolName} failed: ${JSON.stringify(errorData)}`)
  }

  return await response.json()
}

export async function POST(request: NextRequest) {
  try {
    const { userInput, currentChain } = await request.json()

    if (!userInput) {
      return NextResponse.json(
        { error: { code: 1004, message: 'User input cannot be empty' } },
        { status: 400 }
      )
    }

    console.log('\n=== New Request (MCP Host) ===')
    console.log('User input:', userInput)
    console.log('Current chain:', currentChain)

    // Step 0: Discover available MCP tools
    console.log('\n--- Step 0: Discover MCP Tools ---')
    const availableTools = await discoverMCPTools()
    console.log(`✅ Discovered ${availableTools.length} tools:`, availableTools.map((t: any) => t.name))

    // Step 1: LLM parses intent (Brain thinks)
    console.log('\n--- Step 1: LLM Parse Intent ---')
    const intent = await parseIntentWithLLM(userInput, currentChain)
    console.log('Parsed intent:', JSON.stringify(intent, null, 2))

    // Step 2: Call MCP tool to build transaction (Hands execute)
    console.log('\n--- Step 2: Call MCP Tool ---')
    const transactionRequest = await callMCPTool(intent)
    console.log('Transaction request:', JSON.stringify(transactionRequest, null, 2))

    // Step 3: LLM could do post-processing here if needed
    // For now, we just return the result
    console.log('✅ Request complete')
    
    return NextResponse.json(transactionRequest)

  } catch (error: any) {
    console.error('❌ API Route error:', error)
    
    // Check if MCP Server is reachable
    if (error.code === 'ECONNREFUSED' || error.message?.includes('fetch failed')) {
      return NextResponse.json(
        { 
          error: { 
            code: 9002, 
            message: 'Cannot connect to MCP Server. Please ensure MCP Server is running on port 3001.',
            details: 'Run: cd mcp-server && npm run dev'
          } 
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: { code: 9001, message: error.message || 'Internal server error' } },
      { status: 500 }
    )
  }
}
