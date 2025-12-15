/**
 * MCP Server - Intent parser tool
 * Calls Qwen API to parse natural language into structured intent
 */

import OpenAI from 'openai'
import { Intent } from '../types'
import { ErrorCode, MCPError, retryWithBackoff } from '../types/errors'
import { loadPrompt, buildUserPrompt } from '../utils/prompts'

export interface ParseIntentInput {
  userInput: string
  currentChain?: string
}

export async function parseIntent(input: ParseIntentInput): Promise<Intent> {
  const { userInput, currentChain } = input

  // Load API configuration from environment
  const apiKey = process.env.QWEN_API_KEY
  const model = process.env.QWEN_MODEL || 'qwen-max'

  if (!apiKey) {
    throw new MCPError(
      ErrorCode.CONFIG_ERROR,
      'QWEN_API_KEY not configured in environment variables'
    )
  }

  // Initialize OpenAI client (Qwen compatible mode)
  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1'
  })

  // Load prompts
  const systemPrompt = loadPrompt('intent-parser-system.txt')
  const userPrompt = buildUserPrompt(userInput, currentChain)

  console.log('🔍 Parsing intent with Qwen...')
  console.log('User input:', userInput)
  if (currentChain) {
    console.log('Current chain:', currentChain)
  }

  try {
    // Call Qwen API with retry logic
    const completion = await retryWithBackoff(async () => {
      return await client.chat.completions.create({
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
      })
    })

    if (!completion.choices?.[0]?.message?.content) {
      throw new MCPError(
        ErrorCode.LLM_API_ERROR,
        'LLM API returned invalid response format'
      )
    }

    const content = completion.choices[0].message.content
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

    // Validate intent
    validateIntent(intent)

    console.log('✅ Intent parsed successfully:', intent)
    return intent

  } catch (error: any) {
    console.error('❌ Intent parsing failed:', error)

    // Map OpenAI SDK errors to MCP errors
    if (error instanceof MCPError) {
      throw error
    }

    if (error.status === 401 || error.status === 403) {
      throw new MCPError(
        ErrorCode.LLM_AUTH_FAILED,
        'LLM API authentication failed. Please check your API key.',
        error
      )
    }

    if (error.status === 429) {
      throw new MCPError(
        ErrorCode.LLM_RATE_LIMIT,
        'LLM API rate limit exceeded. Please try again later.',
        error
      )
    }

    if (error.status === 503) {
      throw new MCPError(
        ErrorCode.LLM_SERVICE_UNAVAILABLE,
        'LLM API service unavailable. Please try again later.',
        error
      )
    }

    if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
      throw new MCPError(
        ErrorCode.LLM_TIMEOUT,
        'LLM API request timeout. Please try again.',
        error
      )
    }

    throw new MCPError(
      ErrorCode.INTENT_PARSE_FAILED,
      `Failed to parse intent: ${error.message}`,
      error
    )
  }
}

/**
 * Validate parsed intent
 */
function validateIntent(intent: Intent): void {
  // Check required fields
  if (!intent.action) {
    throw new MCPError(
      ErrorCode.INTENT_INVALID_FORMAT,
      'Missing required field: action'
    )
  }

  // Validate action type
  if (intent.action !== 'transfer' && intent.action !== 'cross_chain_transfer') {
    throw new MCPError(
      ErrorCode.INTENT_UNSUPPORTED_ACTION,
      `Unsupported action: ${intent.action}. Only 'transfer' and 'cross_chain_transfer' are supported.`
    )
  }

  // Validate token (only ZETA supported)
  if (intent.fromToken && intent.fromToken !== 'ZETA') {
    throw new MCPError(
      ErrorCode.INTENT_UNSUPPORTED_ACTION,
      `Unsupported token: ${intent.fromToken}. Only ZETA is supported.`
    )
  }

  // Validate chains
  if (intent.fromChain && intent.fromChain !== 'zetachain') {
    throw new MCPError(
      ErrorCode.INTENT_UNSUPPORTED_ACTION,
      `Unsupported source chain: ${intent.fromChain}. Only zetachain is supported.`
    )
  }

  if (intent.toChain && intent.toChain !== 'zetachain' && intent.toChain !== 'bsc') {
    throw new MCPError(
      ErrorCode.INTENT_UNSUPPORTED_ACTION,
      `Unsupported target chain: ${intent.toChain}. Only zetachain and bsc are supported.`
    )
  }

  // Validate amount if present
  if (intent.amount) {
    const amount = parseFloat(intent.amount)
    if (isNaN(amount) || amount <= 0) {
      throw new MCPError(
        ErrorCode.INTENT_INVALID_FORMAT,
        `Invalid amount: ${intent.amount}`
      )
    }
  }

  // Validate recipient address if present
  if (intent.recipient) {
    if (!intent.recipient.startsWith('0x') || intent.recipient.length !== 42) {
      throw new MCPError(
        ErrorCode.INTENT_INVALID_FORMAT,
        `Invalid recipient address format: ${intent.recipient}`
      )
    }
  }
}
