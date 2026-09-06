import { Analysis } from '../../models/Analysis.js';
import { AIService } from '../ai/AIService.js';
import { WebsiteScraper } from '../scraper/WebsiteScraper.js';
import type { AnalysisRequest } from '../../validators/analysis.js';

export class AnalysisService {
  constructor(private readonly scraper = new WebsiteScraper(), private readonly ai = new AIService()) {}

  async create(input: AnalysisRequest) {
    const homepage = await this.scraper.scrape(input.targetUrl);
    const pages = await Promise.all(homepage.discoveredUrls.slice(0, 3).map(async (url) => {
      try { return await this.scraper.scrape(url); } catch { return null; }
    }));
    const scrapedInformation = { homepage, additionalPages: pages.filter((page): page is NonNullable<typeof page> => page !== null) };
    const result = await this.ai.analyze({ ...input, targetUrl: homepage.url, scraped: scrapedInformation });
    return Analysis.create({ companyName: input.companyName, companyServices: input.services, companyDescription: input.companyDescription, targetUrl: homepage.url, scrapedInformation, result });
  }

  list() { return Analysis.find().sort({ createdAt: -1 }).select('-scrapedInformation').lean(); }
  get(id: string) { return Analysis.findById(id).lean(); }
  remove(id: string) { return Analysis.findByIdAndDelete(id); }
}
