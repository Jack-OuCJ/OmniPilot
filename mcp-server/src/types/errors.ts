/**
 * MCP Server - Error codes and error handling
 */

export enum ErrorCode {
  // Intent parsing errors (1xxx)
  INTENT_PARSE_FAILED = 1001,
  INTENT_INVALID_FORMAT = 1002,
  INTENT_UNSUPPORTED_ACTION = 1003,
  INTENT_MISSING_PARAMS = 1004,
  INTENT_INVALID = 1005,
  
  // LLM errors (2xxx)
  LLM_API_ERROR = 2001,
  LLM_TIMEOUT = 2002,
  LLM_RATE_LIMIT = 2003,
  LLM_AUTH_FAILED = 2004,
  LLM_SERVICE_UNAVAILABLE = 2005,
  
  // Transaction building errors (3xxx)
  TX_BUILD_FAILED = 3001,
  TX_INVALID_CHAIN = 3002,
  TX_INVALID_ADDRESS = 3003,
  TX_INVALID_AMOUNT = 3004,
  TX_UNSUPPORTED_TOKEN = 3005,
  TX_UNSUPPORTED_OPERATION = 3006,
  
  // Feature support errors (4xxx)
  FEATURE_NOT_SUPPORTED = 4001,
  
  // System errors (9xxx)
  INTERNAL_ERROR = 9001,
  CONFIG_ERROR = 9002,
}

export class MCPError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public details?: unknown
  ) {
    super(message)
    this.name = 'MCPError'
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
      }
    }
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class UnsupportedChainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UnsupportedChainError'
  }
}

/**
 * Retry logic for LLM API calls
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error: any) {
      lastError = error
      
      // Check if error is retryable
      const isRetryable = 
        error.status === 503 ||
        error.status === 429 ||
        error.code === 'ETIMEDOUT' ||
        error.message?.includes('timeout')
      
      if (attempt < maxRetries && isRetryable) {
        const delay = baseDelay * attempt
        console.log(`⏳ Retry attempt ${attempt}/${maxRetries} after ${delay}ms`)
        await new Promise(resolve => setTimeout(resolve, delay))
        continue
      }
      
      throw error
    }
  }
  
  throw lastError
}
