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

// System prompt for intent parsing
const SYSTEM_PROMPT = `You are a professional blockchain intent parser assistant. Your task is to convert user's natural language requests into structured JSON format.

Supported intent types:
1. transfer: On-chain transfer on ZetaChain (sending ZETA on ZetaChain)
2. cross_chain_transfer: Cross-chain transfer (from ZetaChain to BSC)

Supported chains:
- zetachain (ZetaChain, Zeta)
- bsc (BSC, Binance Smart Chain)

Important rules:
1. If user sends ZETA to another address on ZetaChain, use action: "transfer", both fromChain and toChain are "zetachain"
2. If user says "cross-chain to BSC", "send to BSC", "transfer from ZetaChain to BSC", use action: "cross_chain_transfer", fromChain: "zetachain", toChain: "bsc"
3. Only supports ZETA token, no other tokens supported
4. If user mentions other tokens or chains, return error

Please analyze user's intent and return JSON in the following format:
{
  "action": "intent type",
  "fromChain": "source chain (if needed)",
  "toChain": "target chain (if needed)",
  "fromToken": "ZETA",
  "toToken": "ZETA",
  "amount": "amount (if needed)",
  "recipient": "recipient address (if needed)"
}

Return only JSON, no other text.`

function buildUserPrompt(userInput: string, currentChain?: string): string {
  let prompt = `User input: ${userInput}`
  if (currentChain) {
    prompt += `\nUser's current chain: ${currentChain}`
  }
  return prompt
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
 */
async function callMCPTool(toolName: string, params: any) {
  console.log(`🔧 Calling MCP tool: ${toolName}`)
  console.log('Parameters:', JSON.stringify(params, null, 2))

  const response = await fetch(`${MCP_SERVER_URL}/api/tools/${toolName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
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
    const transactionRequest = await callMCPTool('build_transaction', { intent })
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
