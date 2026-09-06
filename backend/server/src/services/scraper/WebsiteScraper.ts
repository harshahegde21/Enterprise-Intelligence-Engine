import dns from 'node:dns/promises';
import { URL } from 'node:url';
import { AppError } from '../../utils/AppError.js';
import { env } from '../../config/env.js';
import type { ScrapedInformation } from '../../types/analysis.js';
import * as cheerio from 'cheerio';

const blockedHost = (host: string): boolean => {
  const h = host.toLowerCase();
  return h === 'localhost' || h.endsWith('.localhost') || h === 'metadata.google.internal' || h === '0.0.0.0' || h === '::1' || /^127\./.test(h) || /^169\.254\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(h);
};

const safeUrl = async (value: string): Promise<URL> => {
  let parsed: URL;
  try { parsed = new URL(value); } catch { throw new AppError(400, 'INVALID_URL', 'Enter a valid website URL.'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || blockedHost(parsed.hostname)) throw new AppError(400, 'URL_NOT_ALLOWED', 'Only public HTTP/HTTPS website URLs are allowed.');
  try {
    const addresses = await dns.lookup(parsed.hostname, { all: true });
    if (addresses.some(({ address }) => blockedHost(address) || address.startsWith('fc') || address.startsWith('fd'))) throw new AppError(400, 'URL_NOT_ALLOWED', 'This website resolves to a private or internal address.');
  } catch (error) { if (error instanceof AppError) throw error; throw new AppError(400, 'URL_UNRESOLVED', 'The website hostname could not be resolved.'); }
  return parsed;
};

export class WebsiteScraper {
  private async fetchPage(url: URL): Promise<{ url: URL; html: string }> {
    let current = url;
    for (let redirects = 0; redirects <= 5; redirects += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), env.scraperTimeoutMs);
      try {
        const response = await fetch(current, { signal: controller.signal, redirect: 'manual', headers: { 'User-Agent': 'LeadClientAI/1.0 (+website-analysis)' } });
        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get('location');
          if (!location) throw new AppError(502, 'SCRAPE_REDIRECT_ERROR', 'The website returned an invalid redirect.');
          current = await safeUrl(new URL(location, current).toString());
          continue;
        }
        if (!response.ok) throw new AppError(502, 'SCRAPE_HTTP_ERROR', `The website returned HTTP ${response.status}.`);
        const length = Number(response.headers.get('content-length') ?? 0);
        if (length > 5_000_000) throw new AppError(413, 'SCRAPE_TOO_LARGE', 'The website response is too large to analyze.');
        const html = await response.text();
        return { url: current, html };
      } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError(502, 'SCRAPE_FAILED', 'The website could not be fetched or timed out.');
      } finally { clearTimeout(timer); }
    }
    throw new AppError(502, 'SCRAPE_REDIRECT_LIMIT', 'The website exceeded the redirect limit.');
  }

  async scrape(input: string): Promise<ScrapedInformation> {
    const page = await this.fetchPage(await safeUrl(input));
    const $ = cheerio.load(page.html);
    $('script, style, noscript, svg, nav, footer, form').remove();
    const title = $('title').first().text().trim();
    const description = $('meta[name="description"]').attr('content')?.trim() ?? '';
    const headings = $('h1, h2, h3').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().filter(Boolean).slice(0, 30);
    const paragraphs = $('p').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().filter((text) => text.length > 30).slice(0, 80);
    const links = $('a[href]').map((_, el) => $(el).attr('href')).get().filter((href): href is string => Boolean(href)).map((href) => { try { return new URL(href, page.url).toString(); } catch { return ''; } }).filter((href) => { try { return new URL(href).origin === page.url.origin; } catch { return false; } });
    const text = [title, description, ...headings, ...paragraphs].join('\n').slice(0, env.scraperMaxContentChars);
    if (text.trim().length < 20) throw new AppError(422, 'EMPTY_WEBSITE', 'The website did not contain enough readable content to analyze.');
    const discoveredUrls = [...new Set(links)].filter((link) => !/[#?]/.test(link) && !/\.(pdf|jpg|jpeg|png|gif|zip)$/i.test(link)).slice(0, 5);
    return { url: page.url.toString(), title, description, headings, paragraphs, links: [...new Set(links)].slice(0, 50), text, discoveredUrls };
  }
}
