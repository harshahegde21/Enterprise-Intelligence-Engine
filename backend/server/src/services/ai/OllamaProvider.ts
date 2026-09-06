import axios from 'axios';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import type { AIOptions, AIProvider } from './AIProvider.js';

interface OllamaResponse { response?: string; error?: string; }

export class OllamaProvider implements AIProvider {
  async generate(prompt: string, options: AIOptions = {}): Promise<string> {
    try {
      const response = await axios.post<OllamaResponse>(
        `${env.ollamaBaseUrl.replace(/\/$/, '')}/api/generate`,
        { model: env.ollamaModel, prompt, stream: false, format: 'json', options: { temperature: options.temperature ?? 0.2 } },
        { timeout: options.timeoutMs ?? env.aiTimeoutMs }
      );
      if (response.data.error) throw new AppError(502, 'AI_MODEL_ERROR', response.data.error);
      if (!response.data.response) throw new AppError(502, 'AI_EMPTY_RESPONSE', 'The AI provider returned no response.');
      return response.data.response;
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new AppError(502, 'AI_MODEL_UNAVAILABLE', `Ollama model '${env.ollamaModel}' is unavailable.`);
      }
      throw new AppError(502, 'AI_UNAVAILABLE', 'Ollama could not be reached. Check that it is running and the model is installed.');
    }
  }
}
