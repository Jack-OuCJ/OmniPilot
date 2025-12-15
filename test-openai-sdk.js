/**
 * Test Qwen API using OpenAI SDK
 */

require('dotenv').config()
const OpenAI = require('openai').default

async function testQwenWithOpenAISDK() {
  const apiKey = process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY
  
  if (!apiKey) {
    console.error('❌ API Key not found in environment variables')
    console.error('Please set QWEN_API_KEY or DASHSCOPE_API_KEY in .env file')
    process.exit(1)
  }
  
  console.log('🔍 Testing Qwen API using OpenAI SDK...')
  console.log('API Key:', apiKey.substring(0, 10) + '...')
  
  try {
    const client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    })
    
    const completion = await client.chat.completions.create({
      model: 'qwen-max',
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Say "Hello, OpenAI SDK!"' },
      ],
      temperature: 0.3,
    })
    
    console.log('✅ API call successful!')
    console.log('Response:', completion.choices[0].message.content)
    console.log('\n✅ 所有测试通过！API Key 有效，可以正常使用。')
    
  } catch (error) {
    console.error('❌ API call failed:')
    console.error('Status:', error.status)
    console.error('Message:', error.message)
    console.error('Type:', error.type)
    console.error('Code:', error.code)
    
    if (error.status === 401) {
      console.error('\n⚠️  API Key 无效或已过期')
      console.error('请访问 https://dashscope.console.aliyun.com/ 获取新的 API Key')
    } else if (error.status === 403) {
      console.error('\n⚠️  API Key 没有权限或账户未开通服务')
      console.error('请访问 https://dashscope.console.aliyun.com/ 检查账户状态')
    } else if (error.status === 503) {
      console.error('\n⚠️  服务暂时不可用，可能原因：')
      console.error('   1. API Key 无效')
      console.error('   2. 账户未开通服务或余额不足')
      console.error('   3. 服务暂时维护')
      console.error('\n请访问 https://dashscope.console.aliyun.com/ 检查账户状态')
    }
    
    process.exit(1)
  }
}

testQwenWithOpenAISDK()
