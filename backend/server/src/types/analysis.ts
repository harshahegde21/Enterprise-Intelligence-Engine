export interface ScrapedInformation {
  url: string;
  title: string;
  description: string;
  headings: string[];
  paragraphs: string[];
  links: string[];
  text: string;
  discoveredUrls: string[];
}

export interface AnalysisResult {
  isPotentialClient: boolean;
  matchScore: number;
  companyName: string;
  businessDescription: string;
  identifiedNeeds: string[];
  matchingServices: string[];
  reasoning: string;
  recommendation: string;
  companyDossier: string;
  keyBusinessInsights: string;
  industryAndBusinessModel: string;
  serviceAlignmentAnalysis: string;
  researchJourneyTrace: string;
  verdict: 'PURSUE' | 'MAYBE' | 'NOT PURSUE';
  whyNow: string;
  outreachStrategy: string;
  decisionMaker: string;
}
