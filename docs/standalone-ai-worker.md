# Standalone C1 AI Worker

## Architecture

- Website Worker: `c1-mastery`
- Dedicated AI Worker: `c1-ai-api`
- Provider: Google Gemini `gemini-3.5-flash-lite`
- Public endpoint: `https://c1-ai-api.ebram-a.workers.dev/api/ai`
- Health check: `https://c1-ai-api.ebram-a.workers.dev/health`

The website continues to use its existing same-origin `/api/ai` endpoint until the new Worker is deployed, its secret is configured, and the health and live AI tests pass. The frontend switches only when `VITE_AI_API_URL` is set at build time. Remove that variable to roll back to the existing endpoint.

## Cloudflare deployment

1. In Cloudflare, create the Worker `c1-ai-api` first (a temporary Hello World deployment is enough). This avoids granting a CI token account-wide Admin permissions just to create the Worker.
2. Create a Cloudflare API token with the Workers **Editor** role scoped only to the existing `c1-ai-api` Worker. Cloudflare documents that updating an existing Worker and managing its secrets require Worker Editor; creating a new Worker would require product-level Admin. See the [Workers authorization documentation](https://developers.cloudflare.com/workers/authorization/workers/).
3. Add that token as the GitHub Actions secret `CLOUDFLARE_API_TOKEN`.
4. Run the manual `Deploy C1 AI Worker` GitHub Actions workflow. It deploys the code and configures `GEMINI_API_KEY` from the existing GitHub Actions secret without printing its value.
5. Verify the health endpoint and a real `/api/ai` request before switching the website.
6. Set `VITE_AI_API_URL=https://c1-ai-api.ebram-a.workers.dev` in the website's Cloudflare build variables, then trigger a new website build. Removing the variable restores the old same-origin endpoint.

The account ID is configured in the workflow; it is an identifier, not a secret.

## Security and operations

- The Gemini key is read only from the Cloudflare Worker Secret binding and is never returned to the browser.
- CORS is restricted to the C1 production Worker origin, its Cloudflare branch-preview hostnames, C1 Pages hostnames, and localhost development. CORS is a browser policy, not authentication: non-browser callers can forge an Origin header, so do not treat the allowlist as an access-control boundary.
- Requests use bounded JSON bodies and per-field character limits, and accept only known task names.
- Cloudflare's Rate Limiting binding limits each IP to 12 requests per 60 seconds **per Cloudflare location**. Cloudflare documents these counters as approximate and not a strict global quota. It is an abuse-reduction layer, not a guaranteed spend cap. Use account spending limits and stronger user/Turnstile verification if the endpoint receives broader traffic.
- Provider logs contain only HTTP/provider status codes. Prompts, user text, API keys, and provider error messages are not logged.
- Production and preview secrets are separate. Preview AI calls need a Preview `GEMINI_API_KEY` binding or must remain disabled.
