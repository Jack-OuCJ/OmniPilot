/**
 * Test Qwen API with compatible mode endpoint
 */

require('dotenv').config()
const axios = require('axios')

async function testQwenCompatibleMode() {
  const apiKey = process.env.QWEN_API_KEY
  
  if (!apiKey) {
    console.error('❌ QWEN_API_KEY not found in environment variables')
    process.exit(1)
  }
  
  console.log('🔍 Testing Qwen API (Compatible Mode)...')
  console.log('API Key:', apiKey.substring(0, 10) + '...')
  
  try {
    const response = await axios.post(
      'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
      {
        model: 'qwen-max',
        messages: [
          { role: 'system', content: 'You are a helpful assistant.' },
          { role: 'user', content: 'Say "Hello"' },
        ],
        temperature: 0.3,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    )
    
    console.log('✅ API Key is valid (Compatible Mode)!')
    console.log('Response:', response.data.choices[0].message.content)
    
  } catch (error) {
    console.error('❌ API test failed (Compatible Mode):')
    
    if (error.response) {
      console.error('Status:', error.response.status)
      console.error('Data:', JSON.stringify(error.response.data, null, 2))
      
      if (error.response.status === 401) {
        console.error('\n⚠️  API Key 无效或已过期')
        console.error('请访问 https://dashscope.console.aliyun.com/ 获取新的 API Key')
      } else if (error.response.status === 403) {
        console.error('\n⚠️  API Key 没有权限')
      } else if (error.response.status === 503) {
        console.error('\n⚠️  可能的问题：')
        console.error('   1. API Key 格式不正确（应该是 sk-xxx 格式）')
        console.error('   2. 账户未开通服务或余额不足')
        console.error('   3. API Key 已失效')
      }
    } else {
      console.error('Error:', error.message)
    }
    
    process.exit(1)
  }
}

testQwenCompatibleMode()
