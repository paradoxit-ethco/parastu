import process from 'node:process';

export const config = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  pollTimeout: Number(process.env.TELEGRAM_POLL_TIMEOUT || 30),
  maxContextMessages: Number(process.env.MAX_CONTEXT_MESSAGES || 12),
  llmApiUrl: process.env.LLM_API_URL || '',
  llmApiKey: process.env.LLM_API_KEY || '',
  llmModel: process.env.LLM_MODEL || ''
};
