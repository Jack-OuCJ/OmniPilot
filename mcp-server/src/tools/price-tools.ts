/**
 * Price Query Tools for MCP Server
 * Get real-time token prices from CoinMarketCap API
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'

const execAsync = promisify(exec)

/**
 * Tool: Get Token Price
 */
export const GET_TOKEN_PRICE_TOOL: Tool = {
  name: 'get_token_price',
  description: 'Get real-time token price in USD. Supports major tokens like ETH, BTC, USDT, USDC, etc.',
  inputSchema: {
    type: 'object',
    properties: {
      token: {
        type: 'string',
        description: 'Token symbol (e.g., ETH, BTC, SOL, USDT)',
      },
      chain: {
        type: 'string',
        description: 'Chain name (e.g., ethereum, solana, bitcoin)',
        enum: ['ethereum', 'solana', 'bitcoin', 'polygon', 'arbitrum', 'optimism', 'base'],
      },
    },
    required: ['token'],
  },
  annotations: {
    title: 'Get Token Price',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
}

// Supported tokens (CoinMarketCap uses token symbols directly)
const SUPPORTED_TOKENS = [
  'ETH', 'BTC', 'SOL', 'USDT', 'USDC', 'MATIC', 'ARB', 'OP', 
  'ZETA', 'BNB', 'AVAX', 'DAI', 'LINK', 'UNI', 'AAVE'
]

/**
 * Query token price from CoinMarketCap
 */
export async function getTokenPrice(args: {
  token: string
  chain?: string
}): Promise<any> {
  const { token, chain } = args
  
  const tokenSymbol = token.toUpperCase()
  
  if (!SUPPORTED_TOKENS.includes(tokenSymbol)) {
    return {
      success: false,
      error: {
        code: 'UNSUPPORTED_TOKEN',
        message: `Token ${token} is not supported yet`,
        supportedTokens: SUPPORTED_TOKENS,
      }
    }
  }
  
  try {
    // Get API key from environment
    const apiKey = process.env.COIN_MARKET_CAP_API_KEY
    if (!apiKey) {
      throw new Error('COIN_MARKET_CAP_API_KEY not found in environment variables')
    }
    
    console.log(`🔄 Fetching ${tokenSymbol} price via curl...`)
    
    // Use curl command directly since it works reliably
    // This avoids Node.js fetch issues with network/DNS/proxy
    const curlCommand = `curl -sS -G "https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest" \
      --data-urlencode "symbol=${tokenSymbol}" \
      --data-urlencode "convert=USD" \
      -H "Accept: application/json" \
      -H "X-CMC_PRO_API_KEY: ${apiKey}" \
      --max-time 30`
    
    const { stdout, stderr } = await execAsync(curlCommand)
    
    if (stderr) {
      console.error('⚠️ curl stderr:', stderr)
    }
    
    if (!stdout || stdout.trim() === '') {
      throw new Error('Empty response from CoinMarketCap API')
    }
    
    const data = JSON.parse(stdout)
    
    if (data.status.error_code !== 0) {
      throw new Error(data.status.error_message || 'CoinMarketCap API error')
    }
    
    const tokenData = data.data[tokenSymbol]
    if (!tokenData) {
      throw new Error('Token data not found in response')
    }
    
    const quote = tokenData.quote.USD

    console.log(`✅ Fetched ${tokenSymbol} price: $${quote.price}`)
    
    return {
      success: true,
      token: tokenSymbol,
      chain: chain || 'N/A',
      price: quote.price,
      change1h: quote.percent_change_1h,
      change24h: quote.percent_change_24h,
      change7d: quote.percent_change_7d,
      marketCap: quote.market_cap,
      volume24h: quote.volume_24h,
      timestamp: quote.last_updated,
    }
    
  } catch (error: any) {
    console.error('❌ Failed to fetch token price:', error)
    return {
      success: false,
      error: {
        code: 'PRICE_FETCH_FAILED',
        message: error.message || 'Failed to fetch price from CoinMarketCap',
      }
    }
  }
}

/**
 * Calculate token amount from USD value
 */
export async function calculateTokenAmount(args: {
  usdAmount: number
  token: string
  chain?: string
}): Promise<any> {
  const { usdAmount, token, chain } = args
  
  // First get the token price
  const priceResult = await getTokenPrice({ token, chain })
  
  if (!priceResult.success) {
    return priceResult
  }
  
  const tokenAmount = usdAmount / priceResult.price
  
  return {
    success: true,
    usdAmount,
    token: token.toUpperCase(),
    tokenAmount: tokenAmount.toString(),
    price: priceResult.price,
    calculation: `${usdAmount} USD ÷ ${priceResult.price} USD/${token} = ${tokenAmount} ${token}`,
  }
}
