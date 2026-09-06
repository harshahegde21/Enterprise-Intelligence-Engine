import { z } from 'zod';

export const analysisRequestSchema = z.object({
  companyName: z.string().trim().min(1).max(160),
  services: z.string().trim().min(1).max(6000),
  companyDescription: z.string().trim().max(3000).optional().default(''),
  targetUrl: z.string().trim().url().max(2048)
});

export const analysisResultSchema = z.object({
  isPotentialClient: z.boolean(),
  matchScore: z.number().int().min(0).max(100),
  companyName: z.string(),
  businessDescription: z.string(),
  identifiedNeeds: z.array(z.string()),
  matchingServices: z.array(z.string()),
  reasoning: z.string(),
  recommendation: z.string(),
  companyDossier: z.string(),
  keyBusinessInsights: z.string(),
  industryAndBusinessModel: z.string(),
  serviceAlignmentAnalysis: z.string(),
  researchJourneyTrace: z.string(),
  verdict: z.enum(['PURSUE', 'MAYBE', 'NOT PURSUE']),
  whyNow: z.string(),
  outreachStrategy: z.string(),
  decisionMaker: z.string()
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
