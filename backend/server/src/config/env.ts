import 'dotenv/config';

const numberEnv = (name: string, fallback: number): number => {
  const value = process.env[name];
  return value ? Number(value) : fallback;
};

export const env = {
  port: numberEnv('PORT', 5000),
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/client-matcher',
  aiProvider: process.env.AI_PROVIDER ?? 'ollama',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434',
  ollamaModel: process.env.OLLAMA_MODEL ?? 'llama3.2:3b',
  aiTimeoutMs: numberEnv('AI_TIMEOUT_MS', 120000),
  scraperTimeoutMs: numberEnv('SCRAPER_TIMEOUT_MS', 10000),
  scraperMaxContentChars: numberEnv('SCRAPER_MAX_CONTENT_CHARS', 30000)
};
