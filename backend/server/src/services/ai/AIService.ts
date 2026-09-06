import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { analysisResultSchema } from '../../validators/analysis.js';
import type { AIProvider } from './AIProvider.js';
import { OllamaProvider } from './OllamaProvider.js';
import type { AnalysisResult } from '../../types/analysis.js';

const providers: Record<string, () => AIProvider> = { ollama: () => new OllamaProvider() };

const parseJson = (raw: string): unknown => {
  try { return JSON.parse(raw); } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { return JSON.parse(raw.slice(start, end + 1)); } catch { return null; }
    }
    return null;
  }
};

export class AIService {
  private readonly provider: AIProvider;
  constructor() {
    const factory = providers[env.aiProvider.toLowerCase()];
    if (!factory) throw new AppError(500, 'AI_PROVIDER_UNSUPPORTED', `Unsupported AI provider '${env.aiProvider}'.`);
    this.provider = factory();
  }

  async analyze(input: { targetUrl: string; companyName: string; services: string; companyDescription: string; scraped: unknown }): Promise<AnalysisResult> {
    const prompt = `You are a senior B2B lead qualification analyst. Use ONLY the supplied website data and company information. Return ONLY valid JSON matching the exact schema. Score 0-100. Be evidence-based and concise enough to be useful.\n\nSchema:\n${JSON.stringify({ isPotentialClient: true, matchScore: 0, companyName: '', businessDescription: '', identifiedNeeds: [], matchingServices: [], reasoning: '', recommendation: '', companyDossier: '', keyBusinessInsights: '', industryAndBusinessModel: '', serviceAlignmentAnalysis: '', researchJourneyTrace: '', verdict: 'MAYBE', whyNow: '', outreachStrategy: '', decisionMaker: '' })}\n\nOUR COMPANY: ${input.companyName}\nSERVICES: ${input.services}\nDESCRIPTION: ${input.companyDescription}\nTARGET URL: ${input.targetUrl}\nWEBSITE DATA: ${JSON.stringify(input.scraped)}`;
    const raw = await this.provider.generate(prompt, { temperature: 0.2 });
    const parsed = analysisResultSchema.safeParse(parseJson(raw));
    if (!parsed.success) throw new AppError(502, 'AI_INVALID_RESPONSE', 'The AI provider returned an invalid analysis format.');
    return parsed.data;
  }
}
