# Standalone C1 AI Worker

## Architecture

- Website Worker: `c1-mastery`
- Dedicated AI Worker: `c1-ai-api`
- Provider: Google Gemini `gemini-3.5-flash-lite`
- Public endpoint: `https://c1-ai-api.ebram-a.workers.dev/api/ai`
- Health check: `https://c1-ai-api.ebram-a.workers.dev/health`

The website continues to use its existing same-origin `/api/ai` endpoint until the new Worker is deployed, its secret is configured, and the health and live AI tests pass. The frontend switches only when `VITE_AI_API_URL` is set at build time. Remove that variable to roll back to the existing endpoint.

## Cloudflare deployment

Use the repository's manual `Deploy C1 AI Worker` GitHub Actions workflow after adding a Cloudflare API token as the GitHub Actions secret `CLOUDFLARE_API_TOKEN`. The workflow uses the existing GitHub Actions secret `GEMINI_API_KEY` to configure the Worker Secret without printing its value.

The Cloudflare token should be scoped to this account and grant Workers Scripts: Edit. The account ID is configured in the workflow; it is an identifier, not a secret.

## Security and operations

- The Gemini key is read only from the Cloudflare Worker Secret binding and is never returned to the browser.
- CORS is restricted to the C1 production Worker origin, its Cloudflare branch-preview hostnames, C1 Pages hostnames, and localhost development.
- Requests require an allowed browser Origin, use bounded JSON bodies and per-field character limits, and accept only known task names.
- Provider logs contain only HTTP/provider status codes. Prompts, user text, API keys, and provider error messages are not logged.
- The in-memory per-IP limiter is a best-effort per-isolate guard, not a global billing quota. Add Cloudflare rate limiting or a Durable Object before relying on it as a spend-control mechanism.
- Production and preview secrets are separate. Preview AI calls need a Preview `GEMINI_API_KEY` binding or must remain disabled.
