# Lead Client AI

Lead Client AI evaluates whether a target website is a promising client for a company using bounded website research and a configurable local LLM.

## Stack and architecture

- `client/`: Vite, React, TypeScript, Tailwind CSS, React Router, Axios
- `server/`: Express, TypeScript, Mongoose, Cheerio, Zod, Axios, Ollama adapter
- `server/src/services/ai/`: provider interface, Ollama implementation, and provider-independent analysis logic
- `server/src/services/scraper/`: URL validation, SSRF checks, redirect handling, HTML extraction, and content limits
- `server/src/services/analysis/`: orchestrates scrape, AI analysis, and persistence

The legacy Python flow's homepage and same-domain endpoint research is retained, with a maximum of three additional pages and bounded extracted text. The two legacy AI stages are represented in one validated analysis response that also retains dossier, timing, outreach, and decision-maker fields.

## Setup

Requirements: Node.js 18+, MongoDB, and Ollama.

1. Copy `.env.example` to `.env` and adjust values.
2. Install dependencies: `npm install`, `npm install --prefix server`, `npm install --prefix client`.
3. Start MongoDB.
4. Install and start Ollama, then pull the configured model with `ollama pull llama3.2:3b`.
5. Run both applications with `npm run dev`.

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Environment

`PORT`, `MONGODB_URI`, `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `AI_TIMEOUT_MS`, `SCRAPER_TIMEOUT_MS`, and `SCRAPER_MAX_CONTENT_CHARS` are supported. Changing `OLLAMA_MODEL` requires no source change. Only the backend reads these values.

## API

- `GET /api/health`
- `POST /api/analyses` with `{ "companyName": "...", "services": "...", "companyDescription": "...", "targetUrl": "https://example.com" }`
- `GET /api/analyses`
- `GET /api/analyses/:id`
- `DELETE /api/analyses/:id`

Successful responses use `{ "success": true, "data": ... }`; failures use `{ "success": false, "message": "...", "errorCode": "..." }`.

## Security and limitations

Only public HTTP/HTTPS hosts are accepted. Localhost, private IPs, link-local metadata hosts, non-HTML assets, excessive responses, and excessive redirects are blocked. DNS rebinding protection is limited to validation before each manual redirect; a hardened deployment should also enforce egress filtering at the network layer. JavaScript-rendered sites, authentication-required sites, robots.txt policy, CAPTCHA, and rate limiting are not bypassed. Raw HTML is never stored.

To add another provider, implement `AIProvider.generate`, register a factory in `server/src/services/ai/AIService.ts`, and add its configuration to the backend environment. Controllers and business logic do not need to change.
