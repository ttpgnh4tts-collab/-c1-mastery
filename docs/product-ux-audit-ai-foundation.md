# C1 Mastery — Product & UX Audit and AI Foundation

**Audit date:** 2026-12-24  
**Baseline:** current `main` after the contextual vocabulary coach and article tutor merges.  
**Scope:** repository-backed product/architecture review. This is not a claim that every route has been manually browser-tested; findings below distinguish verified code facts from items requiring live visual validation.

## 1. Product snapshot

C1 Mastery is a React 18 + TypeScript + Vite learning application for advanced German (C1), with Arabic learning support. Its core learning loop is:

1. Discover a topic in the library.
2. Read a German article.
3. Reveal sentence-level Arabic translations and interact with German words.
4. Save vocabulary.
5. Complete comprehension/discussion exercises.
6. Review progress stored in the browser.

The app currently has no user accounts or server-side learning-profile synchronization. Progress, quiz attempts, saved words, bookmarks, and theme preferences are stored locally. This is an important product constraint: AI features should work without requiring account infrastructure and must never pretend local data is synced across devices.

## 2. Current application map

| Area | Current implementation | AI opportunity |
|---|---|---|
| Home | Learning overview and navigation; local progress data is available in the app | Explain progress, recommend the next learning action, generate a small weekly focus |
| Library | 24 topic areas, three generated C1 articles per topic, plus the Digitalisation topic | Personalised article discovery with transparent reasons |
| Topic/article | Article title, lead, reading metadata, German sections, Arabic sentence translations | Contextual article tutor, paragraph explanation, argument map, discussion prompts |
| Interactive sentences | Sentence-level translation and clickable word modal; local vocabulary metadata and online translation fallback | Sentence grammar coach, clause breakdown, contextual vocabulary explanation |
| Vocabulary | Save/review flow and vocabulary details in the word interaction | Collocations, word-family learning, active recall, spaced review |
| Language practice | Redemittel, grammar and interactive exercises from local data | Adaptive hints, additional practice items, error diagnosis |
| Quiz/discussion | Local quiz attempts, scores and discussion answers | Feedback after submission, evidence-based explanations, targeted follow-up |
| Progress | Local completion and quiz history | Evidence-based strengths/weaknesses and editable study plan |

Verified source locations include `src/App.tsx`, `src/components/InteractiveSentence.tsx`, `src/components/ArticleTutor.tsx`, `src/lib/ai.ts`, `src/articles/`, `src/data/`, and `worker/index.ts`.

## 3. UX findings and priorities

### P0 — AI response presentation is not production quality
The vocabulary coach currently renders the model response as a plain text paragraph (`white-space: pre-wrap`). Markdown markers such as `**bold**` and `### headings` therefore appear literally instead of becoming a readable hierarchy. Long answers sit inside a compact word-detail dialog, making reading tiring and increasing nested-scroll friction. Arabic and German also need explicit direction handling at the block/paragraph level.

**Required design outcome:** a structured, readable explanation surface with real Markdown rendering, safe link handling (no arbitrary HTML), RTL/LTR-aware blocks, clear section hierarchy, readable line length, adequate spacing, and a mobile layout that avoids a tiny nested scroll area. Preserve the existing C1 Mastery visual identity and the underlying dictionary/save/speech actions.

### P1 — AI experiences are separate implementations, not yet a unified interaction system
The article tutor and vocabulary coach each manage loading, errors, answer display, cancellation, and language/context instructions locally. This risks inconsistent behavior and repeated fixes.

**Required foundation:** shared AI response renderer and shared interaction primitives (loading, retry, cancel, empty/error states, language direction, feedback affordance) while keeping task-specific context and prompts separate.

### P1 — Article tutor should remain explicitly source-grounded
The article tutor is attached to the active article and submits its title, lead, bounded German text and learner question only on explicit action. Its prompt instructs the model to stay within the article. Preserve this boundary and make the UI visibly distinguish article evidence from linguistic explanation or interpretation.

### P1 — Progress is local-only
The app has no authenticated profile or cross-device sync. AI recommendations must use only a minimal, user-triggered summary of available local progress. Do not silently upload the full localStorage payload or introduce accounts as a side effect of AI features.

### P2 — AI capabilities exist in the gateway before they exist in the UX
The Worker allow-list includes `tutor`, `explain-sentence`, `vocabulary`, `writing-feedback`, `quiz-feedback`, and `study-plan`. Only the article tutor and vocabulary coach are currently surfaced as user-facing AI experiences. Do not mark the remaining capabilities complete merely because the backend task names exist.

## 4. Design system direction

- Preserve the existing editorial learning identity: calm, high-contrast, green/sage/neutral surfaces and established typography.
- Establish reusable tokens for spacing, radius, border, surface, muted text, focus, and elevation rather than introducing a second visual language.
- Keep content width comfortable for long-form reading; avoid narrow answer columns inside already narrow dialogs.
- Arabic content: `dir="rtl"`, right-aligned text, correct punctuation and list markers.
- German content: `dir="ltr"`; mixed-language explanations should use separate blocks, not one uncontrolled bidirectional paragraph.
- Markdown: render headings, paragraphs, ordered/unordered lists, emphasis, inline code and blockquotes safely; do not render raw HTML from model output.
- Accessibility: semantic headings, visible focus, keyboard-operable controls, announced loading/result/error states, reduced-motion support, WCAG 2.2 AA contrast and target sizes.
- Responsive behavior: desktop dialog may use a wider reading panel; mobile should use a near-full-height sheet/page surface with one primary scroll container.

## 5. AI product contract

Every AI feature must:
1. Be invoked by an explicit learner action.
2. Send only the minimum context required for that task.
3. State what source/context the model is using.
4. Distinguish source facts, linguistic explanations and interpretation.
5. Admit when evidence is missing or uncertain; never invent dictionary forms, grammar facts, article claims or answer keys.
6. Keep official articles, translations, vocabulary records and answer keys read-only.
7. Provide loading, recoverable error, retry and cancellation behavior where relevant.
8. Avoid persistent server-side storage of prompts and answers in the initial release.
9. Use the existing server-side Gemini Worker; never expose the key in browser code.
10. Be evaluated with task-specific quality tests, not only a successful HTTP response.

## 6. Prioritised AI roadmap

### Foundation track — shared experience and quality
- Shared safe Markdown renderer for AI answers.
- Reusable AI response panel and interaction states.
- RTL/LTR content primitives.
- Task-specific prompt contracts and fixture-based tests.
- Measure latency, error categories and learner feedback without logging prompt text or personal content.

### Wave 1 — finish the existing learning loop
1. Vocabulary coach: readable explanation panel, examples/collocations, save-to-vocabulary action only after learner confirmation.
2. Sentence coach: explain clause structure, word order, cases, connectors and register for the selected sentence.
3. Article tutor: explain selected paragraph, argument structure, vocabulary in context, and answer article-grounded questions.

### Wave 2 — practice and assessment
4. Quiz feedback after submission: explain why the learner's choice is right/wrong using the official source; never alter the key.
5. Adaptive exercise generator: create extra practice from a verified grammar/vocabulary target, label generated items as AI-created, and validate before display.
6. Writing coach: task fulfilment, grammar, vocabulary, cohesion and register; provide corrections while preserving meaning and a clearly separated revised version.

### Wave 3 — personal learning
7. Vocabulary active recall and spaced repetition based on explicit review outcomes.
8. Progress coach: summarise local learning evidence and identify gaps without overclaiming.
9. Study planner: produce an editable weekly plan based on available evidence and the learner's stated time budget.
10. Library recommender: explain why an article is recommended and allow the learner to dismiss or adjust suggestions.

### Wave 4 — platform maturity
11. Unified AI activity history stored locally with clear deletion controls, if user research supports it.
12. Optional account/sync architecture only as a separate product decision with privacy and migration design.
13. Cost/quota controls, abuse protection and operational dashboards before broadening usage.

## 7. Recommended implementation sequence

| Order | Bounded PR | Acceptance gate |
|---|---|---|
| 1 | AI answer renderer + vocabulary dialog UX | Markdown renders correctly; Arabic/German direction; no nested-scroll trap; desktop/mobile screenshots; axe passes |
| 2 | Shared AI interaction primitives | Consistent loading/error/retry/cancel; existing vocabulary and article tutor regressions pass |
| 3 | Sentence explanation experience | Correct sentence context; no changes to source translations; Arabic/German output tests |
| 4 | Article paragraph actions | Selected paragraph context only; source-grounding tests |
| 5 | Quiz feedback | Feedback only after answer submission; official answer key unchanged |
| 6 | Writing coach | Structured feedback rubric; preserves intent; user controls before replacing text |
| 7 | Vocabulary review | Explicit Again/Hard/Good/Easy scheduling; local persistence and migration tests |
| 8 | Progress coach and study plan | Only supported by local evidence; editable; no false synced-profile assumptions |

## 8. QA and release gates

For each user-facing AI feature:
- TypeScript/build verification.
- Playwright desktop and mobile flows.
- axe accessibility scan of the changed component.
- Tests for Arabic RTL, German LTR, mixed-language content, long responses, Markdown edge cases, empty response, timeout, 429/5xx, retry and cancellation.
- Verify that prompts contain only the intended context and no unrelated localStorage data.
- Verify no source article, translation, dictionary entry or official answer key changes.
- Cloudflare preview deployment check; then a real, explicit Gemini request in preview where safe.
- Production health check after merge/deploy and rollback plan.

For whole-site review, maintain a route/flow matrix covering home, library, topic, article, words, language practice, sentence popup, vocabulary modal, quiz completion, progress persistence, theme and mobile navigation. Record screenshots at consistent desktop/mobile viewports and keep findings evidence-based. Repository review alone does not count as a completed visual audit.

## 9. Known technical constraints and risks

- React 18 + TypeScript + Vite frontend.
- Browser-local learning state; no server-side user profile.
- Shared client: `src/lib/ai.ts`; endpoint defaults to `/api/ai`.
- Cloudflare Worker: `worker/index.ts`; Gemini key is server-side.
- Worker currently has an in-memory per-instance request counter. This is not a globally consistent quota mechanism across all Worker instances; consider platform rate limiting or durable coordination before scaling.
- Current Worker prompt is a single user content block with task instructions concatenated into text. Consider moving stable policy instructions to Gemini's systemInstruction field (after validating supported model/API behavior) and keep untrusted learner context clearly delimited.
- Avoid logging provider error messages or learner prompts in production unless explicitly sanitized and justified.
- The model name and API request configuration should be verified against current Gemini API behavior in a dedicated smoke/integration test; a minimal GitHub smoke test does not prove every production payload/task is valid.

## 10. Immediate next action

Implement **AI answer renderer + vocabulary dialog UX** as a small isolated feature branch. This directly addresses the demonstrated readability defect and creates the shared presentation foundation for every later AI feature. Do not redesign unrelated pages in the same PR.
