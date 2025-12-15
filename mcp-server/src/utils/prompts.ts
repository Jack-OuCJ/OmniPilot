/**
 * MCP Server - Prompt management
 */

import * as fs from 'fs'
import * as path from 'path'

const PROMPTS_DIR = path.join(__dirname, '../prompts')

export function loadPrompt(filename: string): string {
  const filePath = path.join(PROMPTS_DIR, filename)
  return fs.readFileSync(filePath, 'utf-8')
}

export function buildUserPrompt(userInput: string, currentChain?: string): string {
  const template = loadPrompt('intent-parser-user.txt')
  
  // Simple template replacement
  let result = template.replace('{{userInput}}', userInput)
  
  if (currentChain) {
    result = result.replace('{{#if currentChain}}', '')
    result = result.replace('{{/if}}', '')
    result = result.replace('{{currentChain}}', currentChain)
  } else {
    // Remove conditional block
    result = result.replace(/\{\{#if currentChain\}\}[\s\S]*?\{\{\/if\}\}/g, '')
  }
  
  return result.trim()
}
