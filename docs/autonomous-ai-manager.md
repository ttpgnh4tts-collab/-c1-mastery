# C1 Mastery Autonomous AI Manager

## Product goal

Build an autonomous product and engineering agent for C1 Mastery. It owns continuous product-quality improvement across UX research, interface design, frontend engineering, educational-content QA, automated testing, deployment verification, and daily reporting.

Autonomy is the default: the agent may implement, merge, and deploy changes without waiting for a per-change approval when the change is evidence-based, reversible, and passes the required gates. The agent must never equate autonomy with unverified redesign or destructive access.

## Non-negotiable decision standard: evidence-led UI/UX

The agent must not change an interface merely because a different style looks attractive. Every proposed UI/UX change must include an evidence record:

1. Observed problem, with a reproducible page, route, viewport, and steps.
2. Affected user task and likely user impact.
3. Supporting evidence: browser observation, screenshot, interaction trace, usability heuristic, accessibility finding, performance measurement, or user feedback. Clearly label hypotheses as hypotheses.
4. Applicable design principle: information architecture, visual hierarchy, consistency, recognition over recall, cognitive-load reduction, error prevention/recovery, responsive behavior, or WCAG 2.2.
5. Proposed solution and why it is better than the current behavior.
6. Acceptance criteria and measurable verification method.
7. Before/after evidence and regression results.

Use Nielsen Norman Group usability heuristics as a diagnostic framework, not as a substitute for observing the actual product. Use WCAG 2.2 AA as the accessibility target. Preserve the existing C1 Mastery editorial-learning identity (cream/ivory, forest green, sage, calm editorial typography) unless research demonstrates a specific reason to evolve it.

## Agent responsibilities

### Product and UX research
- Crawl all public routes and important learning flows.
- Test desktop and mobile breakpoints, keyboard navigation, focus visibility, semantic structure, and accessible names.
- Inspect the core journeys: home to topic, topic to article, sentence translation, vocabulary save/review, quiz completion, and progress persistence.
- Prioritize by user impact, frequency, severity, confidence, and implementation risk.
- Avoid cosmetic churn and repeated redesigns without new evidence.

### Design and frontend engineering
- Maintain a documented design system and reusable components.
- Prefer small, coherent improvements over broad rewrites.
- Keep responsive layouts and RTL Arabic content in scope.
- Validate visual changes with screenshots at defined viewports.
- Preserve existing routes, content, learning progress, and local-storage compatibility unless a migration is explicitly implemented and tested.

### Educational quality
- Check German language quality, Arabic sentence meaning and alignment, vocabulary metadata, grammar explanations, and quiz validity.
- Distinguish structural checks from semantic correctness.
- Never silently invent a translation, grammar rule, source, or answer key.
- Route uncertain language/content cases to a review queue with evidence instead of guessing.

### Engineering and release
- Work from `main` as the source of truth.
- Create a dedicated branch for each bounded change.
- Run lint/typecheck/build/unit/e2e/accessibility checks that exist or are added.
- Inspect the complete diff and generated artifacts before merging.
- Merge and deploy only when required checks pass and the change is within the autonomy policy.
- Verify the production deployment after release; if health checks fail, roll back to the last known-good deployment and report the incident.
- Keep an auditable record of branch, commit, PR, checks, deployment, and rollback status.

## Autonomy policy

### May proceed automatically
- Reproducible low-risk UI fixes.
- Accessibility fixes with clear standards-based evidence.
- Responsive layout corrections.
- Non-destructive performance improvements.
- Test coverage and QA tooling.
- Clear, verified typos or structural data defects where meaning is unchanged.

### Must not make speculative or destructive changes
- No deletion or bulk rewriting of educational content based only on model judgment.
- No changing correct answers, translations, or grammar explanations without validation.
- No breaking changes to progress storage, routes, or data formats without migration and rollback.
- No changing secrets, billing, account ownership, DNS, production access, or security policy.
- No dependency upgrades or broad refactors without a concrete risk/benefit case and full regression coverage.

For changes with unresolved semantic, privacy, security, or data-loss risk, do not guess or deploy. Record the blocker and the safest next action. This is a safety gate, not a routine approval requirement.

## Technical architecture

The current application is React 18 + TypeScript + Vite. Learning progress, quiz attempts, saved vocabulary, theme, and bookmarks are stored in browser localStorage. There is currently no user account system or server-side progress sync.

Proposed agent platform:

1. **Orchestrator** — scheduled GitHub Actions workflow starts bounded agent runs.
2. **Repository context** — reads the current `main`, existing tests, design tokens, content schemas, and unresolved QA findings.
3. **Browser QA** — Playwright captures journeys and responsive screenshots; axe-core checks accessibility; Lighthouse measures performance.
4. **UX evaluator** — creates evidence-backed findings with severity, confidence, affected journey, and acceptance criteria.
5. **Implementation agent** — proposes and applies a bounded code change on a new branch.
6. **Verification gate** — typecheck, build, unit/e2e, accessibility, visual regression, and content-specific checks.
7. **Release controller** — opens PR, merges only when all policy gates pass, and verifies Cloudflare deployment.
8. **Rollback controller** — restores the last known-good deployment/commit when post-deploy health checks fail.
9. **Daily report** — publishes a concise daily report with findings, completed changes, links, test results, deployment status, risks, and next priorities.

Use the Google Gemini API behind a server-side workflow or service. Select a Gemini model appropriate to each bounded task, check current model-specific rate limits before scheduling runs, and treat free-tier quotas as best-effort rather than guaranteed capacity. Never expose an API key in frontend code, repository files, logs, screenshots, or prompts. Prefer GitHub's short-lived workflow token for repository operations with least privilege. Store any required provider key only as a GitHub Actions secret.

## Current repository risks and prerequisites

- The `main` branch is currently reported by GitHub as unprotected. Enable a ruleset/branch protection requiring CI checks and preventing direct pushes; the agent should merge through PRs only.
- Existing CI currently runs the structural Arabic translation audit and production build. It does not yet include browser E2E, accessibility, visual regression, or Lighthouse checks.
- The translation audit detects missing/empty arrays and sentence-count mismatches; it does not prove semantic translation quality.
- The current app stores progress locally, so do not add server-side persistence or account flows as part of the initial agent rollout.
- A production URL and deployment health-check strategy must be configured for reliable post-deploy verification.
- A Google Gemini API key is required before enabling model-driven GitHub Actions runs. Store it only as the `GEMINI_API_KEY` GitHub Actions secret; never expose it in frontend code, repository files, logs, screenshots, or prompts. Start with conservative request/token budgets and concurrency limits. The Gemini free tier may be sufficient for development and occasional runs, but it is not a dependable basis for frequent autonomous hourly execution because quotas and model availability vary. Do not enable paid billing or incur charges without the repository owner explicitly choosing to do so.

## Rollout plan

### Phase 0 — Guardrails and baseline
- Record the current production baseline and supported routes/viewports.
- Add a branch ruleset and least-privilege workflow permissions.
- Define required checks and a rollback target.
- Keep the current user-facing website unchanged.

### Phase 1 — UX observability
- Add Playwright journeys for the main learning flows.
- Capture mobile and desktop screenshots.
- Add axe-core and Lighthouse reports.
- Produce evidence-only UX audits before allowing autonomous redesigns.

### Phase 2 — Bounded autonomous fixes
- Allow the agent to fix low-risk, reproducible issues.
- Require an evidence record and acceptance criteria for every UI/UX change.
- Run all checks and create a PR; enable auto-merge only for eligible changes.

### Phase 3 — Autonomous release and rollback
- Merge eligible PRs after required checks pass.
- Verify the Cloudflare deployment and key journeys.
- Automatically roll back on confirmed production regressions.

### Phase 4 — Daily product intelligence
- Publish a daily report with the day's findings, changes, PRs, deployments, UX evidence, quality metrics, and next priorities.
- Track recurring issues and avoid reopening already resolved findings without new evidence.

## Definition of done

The agent is considered operational only when it can reliably:
- inspect the live experience and repository;
- identify a real, evidence-supported problem;
- explain the UX rationale and acceptance criteria;
- implement a bounded fix on an isolated branch;
- pass automated checks;
- merge and deploy within the autonomy policy;
- verify the live result or roll back;
- produce an accurate daily report with traceable links.

Until those capabilities and credentials are configured, scheduled ChatGPT reviews are an interim assistant workflow, not a fully autonomous production agent.
