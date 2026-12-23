# Standalone C1 AI Worker

This Worker is deployed separately from the static site. It serves `POST /api/ai` and keeps `GEMINI_API_KEY` server-side.

## Configure and deploy

1. Create a Cloudflare Worker named `c1-ai-api` from this repository.
2. Deploy with `npx wrangler deploy --config wrangler.ai.jsonc`.
3. Add `GEMINI_API_KEY` as a **Production Secret** in the `c1-ai-api` Worker settings. Add a Preview secret separately only if preview deployments will call Gemini.
4. Set the site's build variable `VITE_AI_API_URL=https://c1-ai-api.ebram-a.workers.dev` only after the Worker has been deployed and its endpoint has passed a real request test.
5. Keep the existing site Worker route available during rollout. If the new service fails, remove the build variable to fall back to the existing same-origin `/api/ai` route.

## Security notes

- The Gemini key is read only from the Worker secret binding and is never returned to the browser.
- CORS is restricted to the C1 production/preview host patterns and localhost development.
- The in-memory per-IP limiter is a best-effort per-isolate guard, not a global quota. Add Cloudflare rate limiting or a Durable Object before relying on it as a billing control.
- No learner prompts or provider error messages are logged.
- Review the production and preview origin allowlists before rollout if the site's canonical hostname changes.
