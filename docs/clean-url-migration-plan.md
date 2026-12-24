# C1 Mastery — Clean URL Migration Plan

Status: proposal only. No route, redirect, canonical URL, hosting, or content identifier is changed by this document.

## 1. Current routing baseline

The application is a Vite + React single-page application. Current public navigation is query-driven:

- Home: /?view=home
- Library: /?view=library
- Topic: /?view=topic&topic={topicId}
- Article: /?view=article&topic={topicId}&article={zeroBasedIndex}
- Vocabulary: /?view=words
- Language practice: /?view=language
- About / privacy: /?view=about and /?view=privacy

The application uses browser history state for back navigation and scroll restoration. The current HTML shell is served through Vite-built static assets configured in wrangler.jsonc. No repository-owned public/_redirects file or Vite router configuration was found during this review.

## 2. Proposed human-readable URL scheme

Use stable, lowercase, German-language slugs and retain explicit language and level segments:

| Destination | Proposed canonical path |
| --- | --- |
| Home | /de/c1 |
| Topic library | /de/c1/themen |
| Topic | /de/c1/themen/{topic-slug} |
| Article | /de/c1/themen/{topic-slug}/artikel/{article-slug} |
| Saved vocabulary | /de/c1/wortschatz |
| Language practice | /de/c1/redemittel-grammatik |
| About | /de/ueber-c1-mastery |
| Privacy | /de/datenschutz |

Do not derive article slugs at runtime from mutable display titles. Add an explicit, reviewed slug registry keyed by stable topic/article identifiers. Topic IDs and article IDs remain the internal source of truth.

## 3. Backward compatibility and migration

1. Keep every existing query URL working indefinitely during migration.
2. Introduce a single route resolver that accepts both clean paths and existing query parameters and resolves them to the same typed internal route.
3. For old query URLs, initially serve the same content without redirecting. Verify bookmarks, browser history, deep links, and external referrals.
4. Once parity is demonstrated, issue permanent redirects (prefer 308 for method preservation, or 301 where platform constraints require) from recognized legacy query URLs to clean canonical paths. Preserve unrelated query parameters only when they have an explicitly documented purpose; do not carry tracking parameters into canonical URLs.
5. Unknown topic/article slugs must produce a deliberate not-found state and must never silently open an unrelated article.
6. Keep a version-controlled mapping table for every legacy topic ID + article index to its new slug. Never infer the mapping from array order after migration.

## 4. Hosting and SPA fallback requirements

Before implementation, verify Cloudflare Pages/Workers behavior for:
- Direct requests to nested clean paths.
- Static asset requests and /api/* Worker routing.
- Trailing slash normalization and URL case.
- Unknown paths and true 404 responses.
- Redirect status codes and query-string handling.

The current wrangler.jsonc declares dist as the assets directory and runs the Worker first for /api/*. Do not add a catch-all Worker rewrite or redirects file until these behaviors are tested against preview deployments; it could shadow API routes or assets.

## 5. SEO and canonicalization

- Every clean route should render one stable canonical URL.
- Legacy query URLs should either redirect to the clean URL or declare the clean URL as canonical after the redirect phase is approved.
- Topic and article pages need unique title and description metadata.
- Open Graph URLs must use the canonical clean URL, not a transient query URL.
- Because the current app is client-rendered, evaluate prerendering/SSR or route-level static HTML for reliable crawler previews before promising per-article metadata to all search engines.
- Generate and validate an XML sitemap only after the clean route registry is stable.

## 6. Required test matrix

For every route type, verify:
- Direct navigation in a fresh browser context.
- Refresh on the nested URL.
- Back/forward navigation and scroll restoration.
- In-app navigation to and from the route.
- Existing query URL compatibility.
- Correct topic/article identity and zero-based legacy index mapping.
- Canonical, title, description, Open Graph and Twitter metadata.
- Desktop and mobile widths (1440, 500, 390 px).
- Unknown slug returns a true not-found response/state.
- Cloudflare preview behavior for /api/* and static assets remains unchanged.

## 7. Rollout and rollback

1. Ship the dual resolver without redirects.
2. Run the full route matrix in preview and collect legacy-route usage for an agreed observation window.
3. Enable redirects only after all known deep links resolve correctly.
4. Keep the legacy resolver and mapping registry for at least one full release cycle after redirects.
5. Roll back by disabling redirects while leaving both route resolvers available; do not delete legacy handling as part of the first rollout.

## 8. Decisions required before implementation

- Confirm final German slug vocabulary and whether an Arabic language namespace will be introduced later.
- Confirm whether the public domain's canonical host includes or excludes www.
- Confirm the redirect observation window and acceptable 404 threshold.
- Decide whether prerendering/SSR is in scope for the URL migration or a separate project.
- Approve the final legal/about route wording and content ownership.

## Scope boundary

This is a planning document only. No route implementation, redirect, sitemap, slug registry, canonical change, hosting configuration, or deployment is included.
