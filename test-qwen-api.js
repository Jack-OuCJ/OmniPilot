/**
 * Test script to verify Qwen API Key
 */

require('dotenv').config()
const axios = require('axios')

async function testQwenAPI() {
  const apiKey = process.env.QWEN_API_KEY
  
  if (!apiKey) {
    console.error('❌ QWEN_API_KEY not found in environment variables')
    process.exit(1)
  }
  
  console.log('🔍 Testing Qwen API Key...')
  console.log('API Key:', apiKey.substring(0, 10) + '...')
  
  try {
    const response = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        model: 'qwen-max',
        input: {
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: 'Say "Hello"' },
          ],
        },
        parameters: {
          temperature: 0.3,
          result_format: 'message',
        },
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    )
    
    console.log('✅ API Key is valid!')
    console.log('Response:', response.data.output.choices[0].message.content)
    
  } catch (error) {
    console.error('❌ API test failed:')
    
    if (error.response) {
      console.error('Status:', error.response.status)
      console.error('Data:', JSON.stringify(error.response.data, null, 2))
      console.error('Headers:', error.response.headers)
      
      if (error.response.status === 401) {
        console.error('\n⚠️  API Key 无效或已过期')
      } else if (error.response.status === 403) {
        console.error('\n⚠️  API Key 没有权限访问该服务')
      } else if (error.response.status === 503) {
        console.error('\n⚠️  服务暂时不可用，可能原因：')
        console.error('   1. API Key 无效')
        console.error('   2. 账户余额不足')
        console.error('   3. 服务暂时维护')
        console.error('\n请访问 https://dashscope.console.aliyun.com/ 检查账户状态')
      }
    } else {
      console.error('Error:', error.message)
    }
    
    process.exit(1)
  }
}

testQwenAPI()
