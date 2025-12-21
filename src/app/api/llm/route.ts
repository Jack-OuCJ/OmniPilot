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
 * Discover available tools from MCP Server and convert to OpenAI function schema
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
 * Convert MCP tool definitions to OpenAI function calling format
 * Also preserves annotations for later use
 */
function convertMCPToolsToOpenAIFormat(mcpTools: any[]) {
  return mcpTools.map((tool) => ({
    type: 'function' as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.inputSchema,
    },
    // Preserve annotations for later reference
    _annotations: tool.annotations,
  }))
}

/**
 * Build a tool metadata map for quick annotation lookup
 */
function buildToolMetadataMap(openAITools: any[]) {
  const map = new Map<string, any>()
  for (const tool of openAITools) {
    map.set(tool.function.name, tool._annotations || {})
  }
  return map
}

/**
 * Call MCP Server tool to execute transaction building
 * MCP Server returns SSE stream, we need to parse it
 */
async function executeMCPTool(toolName: string, toolArgs: any) {
  console.log(`🔧 Calling MCP tool: ${toolName}`)
  console.log('Tool arguments:', JSON.stringify(toolArgs, null, 2))

  const response = await fetch(`${MCP_SERVER_URL}/api/tools/${toolName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(toolArgs),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`MCP tool ${toolName} failed: ${errorText}`)
  }

  // Parse SSE stream
  const reader = response.body?.getReader()
  const decoder = new TextDecoder()
  let result: any = null

  if (!reader) {
    throw new Error('No response body')
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n')

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6) // Remove 'data: ' prefix
        try {
          const parsed = JSON.parse(data)
          
          // Look for the final result event
          // Check if this line was preceded by 'event: result'
          const eventMatch = chunk.match(/event:\s*result\s*\ndata:\s*(.+)/)
          if (eventMatch) {
            result = JSON.parse(eventMatch[1])
          }
        } catch (e) {
          // Skip invalid JSON
        }
      }
    }
  }

  if (!result) {
    throw new Error('No result received from MCP Server')
  }

  return result
}

export async function POST(request: NextRequest) {
  try {
    const { userInput, currentChain, currentWalletAddress, conversationHistory = [] } = await request.json()

    if (!userInput) {
      return NextResponse.json(
        { error: { code: 1004, message: 'User input cannot be empty' } },
        { status: 400 }
      )
    }

    console.log('\n=== New Request (MCP Host) ===')
    console.log('User input:', userInput)
    console.log('Current chain:', currentChain)
    console.log('Current wallet address:', currentWalletAddress)
    console.log('Conversation history length:', conversationHistory.length)

    // Step 0: Discover available MCP tools
    console.log('\n--- Step 0: Discover MCP Tools ---')
    const mcpTools = await discoverMCPTools()
    console.log(`✅ Discovered ${mcpTools.length} tools:`, mcpTools.map((t: any) => t.name))

    // Convert MCP tools to OpenAI function format
    const openAITools = convertMCPToolsToOpenAIFormat(mcpTools)
    
    // Build tool metadata map for quick annotation lookup
    const toolMetadataMap = buildToolMetadataMap(openAITools)

    // Step 1: Call Qwen with function calling
    console.log('\n--- Step 1: LLM with Function Calling ---')
    
    // Build messages with conversation history
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...conversationHistory,
      { role: 'user', content: buildUserPrompt(userInput, currentChain, undefined, currentWalletAddress) }
    ]

    const completion = await qwenClient.chat.completions.create({
      model: QWEN_MODEL,
      messages: messages,
      tools: openAITools,
      tool_choice: 'auto', // Let Qwen decide when to call tools
      temperature: 0.3,
    })

    const assistantMessage = completion.choices[0]?.message

    if (!assistantMessage) {
      throw new Error('LLM returned empty response')
    }

    console.log('✅ LLM response:', JSON.stringify(assistantMessage, null, 2))

    // Check if LLM wants to call a tool
    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      console.log('\n--- Step 2: Execute Tool Call(s) ---')
      
      // Support multiple rounds of tool calls for complex operations
      // e.g., USD amount → get_token_price → calculate → evm_transfer
      let currentMessages = [...messages, assistantMessage]
      let maxRounds = 5 // Prevent infinite loops
      let roundCount = 0
      
      while (roundCount < maxRounds) {
        roundCount++
        console.log(`\n🔄 Tool Call Round ${roundCount}`)
        
        const lastMessage = currentMessages[currentMessages.length - 1]
        
        if (!('tool_calls' in lastMessage) || !lastMessage.tool_calls || lastMessage.tool_calls.length === 0) {
          // No more tool calls, break
          break
        }
        
        // Execute all tool calls in this round
        const toolResults: OpenAI.Chat.ChatCompletionMessageParam[] = []
        
        for (const toolCall of lastMessage.tool_calls) {
          if (toolCall.type !== 'function') {
            continue
          }
          
          const toolName = toolCall.function.name
          const toolArgs = JSON.parse(toolCall.function.arguments)
          
          console.log(`  🔧 Executing: ${toolName}`)
          console.log(`  📥 Arguments:`, toolArgs)
          
          try {
            const toolResult = await executeMCPTool(toolName, toolArgs)
            console.log(`  ✅ Result:`, JSON.stringify(toolResult, null, 2))
            
            // Special logging for price query
            if (toolName === 'get_token_price' && toolResult.success) {
              console.log(`  💰 Price Info: ${toolResult.token} = $${toolResult.price}`)
              
              // Add price verification reminder to the tool result
              // This helps LLM avoid calculation errors
              const priceValue = toolResult.price
              if (typeof priceValue === 'number' && priceValue > 0) {
                // Calculate example amounts to help LLM
                const examples = [
                  { usd: 1, amount: (1 / priceValue).toFixed(8) },
                  { usd: 10, amount: (10 / priceValue).toFixed(8) },
                  { usd: 100, amount: (100 / priceValue).toFixed(8) },
                ]
                toolResult.calculationHint = `To convert USD to ${toolResult.token}, use: token_amount = usd_amount ÷ ${priceValue}. Examples: ${examples.map(e => `$${e.usd}=${e.amount} ${toolResult.token}`).join(', ')}`
                console.log(`  💡 Calculation hint added to help LLM`)
              }
            }
            
            // Check if this is a read-only tool using annotations
            const annotations = toolMetadataMap.get(toolName) || {}
            const isReadOnlyTool = annotations.readOnlyHint === true
            
            console.log(`  📋 Tool annotations:`, annotations)
            console.log(`  🔍 Is read-only tool: ${isReadOnlyTool}`)
            
            if (isReadOnlyTool) {
              // Read-only tool - add result back to conversation for LLM to process
              toolResults.push({
                role: 'tool',
                tool_call_id: toolCall.id,
                content: JSON.stringify(toolResult),
              })
            } else {
              // Transaction tool - return immediately
              console.log('\n✅ Transaction request ready')
              return NextResponse.json(toolResult)
            }
            
          } catch (error: any) {
            console.error(`  ❌ Tool execution failed:`, error)
            toolResults.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify({
                success: false,
                error: error.message || 'Tool execution failed'
              }),
            })
          }
        }
        
        // If we got query tool results, feed them back to LLM
        if (toolResults.length > 0) {
          currentMessages.push(...toolResults)
          
          console.log(`\n🤖 Calling LLM again with tool results...`)
          console.log(`📊 Tool Results Count: ${toolResults.length}`)
          toolResults.forEach((result, idx) => {
            console.log(`  Tool Result ${idx + 1}:`, result.content?.substring(0, 200))
          })
          
          const nextCompletion = await qwenClient.chat.completions.create({
            model: QWEN_MODEL,
            messages: currentMessages,
            tools: openAITools,
            tool_choice: 'auto',
            temperature: 0.3,
          })
          
          const nextMessage = nextCompletion.choices[0]?.message
          
          if (!nextMessage) {
            throw new Error('LLM returned empty response in multi-round call')
          }
          
          console.log('✅ LLM next response:', JSON.stringify(nextMessage, null, 2))
          
          // Check if LLM wants to make another tool call
          if (nextMessage.tool_calls && nextMessage.tool_calls.length > 0) {
            currentMessages.push(nextMessage)
            continue // Go to next round
          } else if (nextMessage.content) {
            // LLM finished with a text response
            return NextResponse.json({
              type: 'question',
              content: nextMessage.content,
            })
          } else {
            throw new Error('LLM response has no content and no tool calls')
          }
        }
        
        break // Exit loop if no tool results to process
      }
      
      if (roundCount >= maxRounds) {
        console.warn('⚠️ Max tool call rounds reached')
        return NextResponse.json({
          type: 'question',
          content: 'Sorry, the operation is too complex. Please simplify your request.',
        })
      }
      
    } else if (assistantMessage.content) {
      // LLM is asking for more information or responding without tool call
      console.log('\n--- LLM Response (No Tool Call) ---')
      console.log('LLM is asking for clarification or responding directly')
      
      return NextResponse.json({
        type: 'question',
        content: assistantMessage.content,
      })
    } else {
      throw new Error('LLM response has no content and no tool calls')
    }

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
