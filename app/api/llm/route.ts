/**
 * SimpleDemo - 精简的 LLM API 路由
 * 使用 Qwen3 进行意图识别
 * 注意：敏感数据（API Key）从环境变量读取，不暴露给客户端
 */

import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { Intent } from '../../../types/intent'

export async function POST(request: NextRequest) {
  try {
    const { userInput, currentChain } = await request.json()

    if (!userInput) {
      return NextResponse.json(
        { error: '用户输入不能为空' },
        { status: 400 }
      )
    }

    // 从环境变量读取 API Key（服务器端，不暴露给客户端）
    const apiKey = process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY
    const model = process.env.QWEN_MODEL || 'qwen-max'
    
    if (!apiKey) {
      console.error('❌ API Key 未配置')
      return NextResponse.json(
        { error: '未配置 API Key。请检查 .env 文件中的 QWEN_API_KEY 或 DASHSCOPE_API_KEY' },
        { status: 500 }
      )
    }
    
    // 初始化 OpenAI 客户端（使用通义千问兼容模式）
    const client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    })

    // 精简的系统提示词（仅支持 ZETA Transfer 和跨链到 BSC）
    const systemPrompt = `你是一个专业的区块链意图解析助手。你的任务是将用户的自然语言请求转换为结构化的 JSON 格式。

支持的意图类型：
1. transfer: ZetaChain 链内转账（在 ZetaChain 上发送 ZETA）
2. cross_chain_transfer: 跨链转账（从 ZetaChain 跨链到 BSC）

支持的链：
- zetachain (ZetaChain、Zeta)
- bsc (BSC、币安智能链、Binance Smart Chain)

重要规则：
1. 如果用户在 ZetaChain 上发送 ZETA 到另一个地址，使用 action: "transfer"，fromChain 和 toChain 都是 "zetachain"
2. 如果用户说"跨链到 BSC"、"发送到 BSC"、"从 ZetaChain 转到 BSC"，使用 action: "cross_chain_transfer"，fromChain: "zetachain"，toChain: "bsc"
3. 仅支持 ZETA 代币，不支持其他代币
4. 如果用户提到其他代币或链，返回错误提示

请分析用户的意图，并返回以下格式的 JSON：
{
  "action": "意图类型",
  "fromChain": "源链（如需要）",
  "toChain": "目标链（如需要）",
  "fromToken": "ZETA",
  "toToken": "ZETA",
  "amount": "数量（如需要）",
  "recipient": "接收地址（如需要）"
}

只返回 JSON，不要包含其他文本。`

    const userPrompt = `用户请求：${userInput}
${currentChain ? `\n当前连接的网络：${currentChain}` : ''}

请仔细分析：
- 如果是 ZetaChain 链内转账，使用 action: "transfer"，fromChain 和 toChain 都是 "zetachain"
- 如果是跨链到 BSC，使用 action: "cross_chain_transfer"，fromChain: "zetachain"，toChain: "bsc"
- 仅支持 ZETA 代币

请分析并返回结构化的意图 JSON。`

    // 调用 Qwen API with retry logic
    let completion
    let lastError
    const maxRetries = 3
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔍 调用 Qwen API (尝试 ${attempt}/${maxRetries})`)
        
        completion = await client.chat.completions.create({
          model: model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
        })
        
        console.log('✅ Qwen API 调用成功')
        break // Success, exit retry loop
        
      } catch (error: any) {
        lastError = error
        console.error(`❌ Qwen API 调用失败 (尝试 ${attempt}/${maxRetries}):`, error.message)
        
        // If it's a 503, 429 or timeout, retry
        const isRetryable = error.status === 503 || 
                           error.status === 429 || 
                           error.code === 'ETIMEDOUT' ||
                           error.message?.includes('timeout')
        
        if (attempt < maxRetries && isRetryable) {
          const delay = attempt * 1000 // Progressive delay
          console.log(`⏳ 等待 ${delay}ms 后重试...`)
          await new Promise(resolve => setTimeout(resolve, delay))
          continue
        }
        
        // For other errors or last attempt, throw
        throw error
      }
    }
    
    if (!completion) {
      throw lastError || new Error('API 调用失败')
    }

    if (!completion.choices?.[0]?.message?.content) {
      throw new Error('API 返回格式异常')
    }

    const content = completion.choices[0].message.content
    
    // 解析 JSON
    const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/) || 
                     content.match(/(\{[\s\S]*\})/)
    
    let intent: Intent
    if (jsonMatch) {
      intent = JSON.parse(jsonMatch[1])
    } else {
      intent = JSON.parse(content)
    }

    // 验证意图（仅支持 ZETA 和指定链）
    if (intent.fromToken && intent.fromToken !== 'ZETA') {
      return NextResponse.json(
        { error: '仅支持 ZETA 代币，不支持其他代币' },
        { status: 400 }
      )
    }

    if (intent.fromChain && intent.fromChain !== 'zetachain') {
      return NextResponse.json(
        { error: '仅支持从 ZetaChain 发起操作' },
        { status: 400 }
      )
    }

    if (intent.toChain && intent.toChain !== 'zetachain' && intent.toChain !== 'bsc') {
      return NextResponse.json(
        { error: '仅支持 ZetaChain 和 BSC 链' },
        { status: 400 }
      )
    }

    return NextResponse.json({ intent })
  } catch (error: any) {
    console.error('❌ LLM API 路由错误:', error)
    
    if (error.response) {
      const status = error.response.status
      const errorData = error.response.data
      
      console.error('错误响应:', {
        status,
        data: errorData,
        headers: error.response.headers
      })
      
    // Handle OpenAI SDK errors
    if (error.status) {
      const status = error.status
      
      console.error('错误响应:', {
        status,
        message: error.message,
        type: error.type,
        code: error.code
      })
      
      if (status === 401) {
        return NextResponse.json(
          { error: 'API Key 无效或已过期。请访问 https://dashscope.console.aliyun.com/ 检查 API Key' },
          { status: 401 }
        )
      }
      
      if (status === 403) {
        return NextResponse.json(
          { error: 'API Key 没有权限或账户未开通服务。请访问 https://dashscope.console.aliyun.com/ 检查账户状态' },
          { status: 403 }
        )
      }
      
      if (status === 503) {
        return NextResponse.json(
          { error: 'API 服务暂时不可用。请检查：1) API Key 是否正确 2) 账户是否有余额 3) 服务是否开通' },
          { status: 503 }
        )
      }
      
      if (status === 429) {
        return NextResponse.json(
          { error: 'API 调用次数超限，请稍后重试' },
          { status: 429 }
        )
      }
      
      return NextResponse.json(
        { error: `API 错误 (${status}): ${error.message}` },
        { status: status }
      )
    }
    
    if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
      return NextResponse.json(
        { error: 'API 请求超时，请检查网络连接后重试' },
        { status: 504 }
      )
    }
    
    return NextResponse.json(
      { error: error.message || 'LLM API 调用失败' },
      { status: 500 }
    )
  }
}
}
