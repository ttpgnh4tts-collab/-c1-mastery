# C1 Mastery — Responsive Website Redesign Roadmap

## Product direction
C1 Mastery is a **website only**. It must work beautifully across desktop, laptop, tablet, and mobile browsers. There is no native app, app-store release, or app-conversion work in this roadmap.

## Non-negotiable principles
- Preserve all existing articles, topic IDs, vocabulary, translations, quiz content, and learning progress.
- Preserve existing working interactions while improving their presentation.
- Responsive web design at all breakpoints; do not treat mobile as a scaled-down desktop.
- Keep the existing React + TypeScript + Vite stack unless a concrete technical need justifies a change.
- Validate each phase with a production build and viewport checks before moving on.
- Implement incrementally on this feature branch; do not replace the current site wholesale.

## Visual direction
Use the approved C1 Mastery visual concept as the reference:
- Warm ivory / cream surfaces
- Forest green primary accent and restrained sage secondary accent
- Dark charcoal text
- Editorial serif headings paired with a clean sans-serif UI/body font
- Calm spacing, subtle borders/shadows, refined rounded cards
- Consistent light and dark themes with accessible contrast

## Phases

### 0. Baseline audit
- Map current views, components, routes, article data, and local-storage behavior.
- Record existing responsive breakpoints and identify overflow/touch-target issues.
- Capture a baseline build result and note existing behavior that must not regress.

### 1. Design system
- Define design tokens for color, typography, spacing, radius, elevation, and motion.
- Align light and dark themes with the approved visual direction.
- Standardize buttons, cards, navigation, badges, progress indicators, inputs, and popovers.
- Keep semantic colors and accessible focus states.

### 2. Dashboard
- Refine the dashboard hierarchy and visual composition.
- Show real learning data only: continue learning, completed articles, saved vocabulary, quiz activity, and weekly goal.
- Responsive layout: multi-column desktop, compact tablet, clear single-column mobile.

### 3. Topic library and topic details
- Refine topic cards, filters, search, progress, and article counts.
- Preserve topic IDs and article associations.
- Use responsive card grids that adapt naturally to viewport width.

### 4. Article reader
- Prioritize readable line length, typography, and reading progress.
- Improve vocabulary and sentence interactions without obscuring the text.
- On narrow screens, use compact popovers/sheets instead of desktop side panels.
- Preserve article completion, navigation, and saved-word behavior.

### 5. Vocabulary and Redemittel
- Improve search, grouping, filters, examples, Arabic meanings, and responsive layouts.
- Keep saved vocabulary behavior intact.

### 6. Quiz and learning progress
- Improve question flow, feedback, result summaries, and progress visualizations.
- Ensure all metrics are derived from actual stored user activity.

### 7. Responsive and accessibility pass
- Test at 320, 375, 390, 430, 768, 1024, 1280, and 1440 px widths.
- Check keyboard navigation, visible focus, contrast, semantic labels, and touch target sizes.
- Resolve horizontal overflow and awkward wrapping.

### 8. Regression and release
- Run TypeScript and production build checks.
- Verify navigation, browser back/forward, theme persistence, article progress, quiz results, and saved words.
- Review desktop, tablet, and mobile before merging.

## Current implementation notes
- Stack: React 18, TypeScript, Vite, lucide-react.
- Main UI is currently concentrated in `src/App.tsx` and `src/styles.css`.
- Topic data is in `src/topics.ts`; article content is under `src/articles/`.
- Existing light/dark theme and browser-local progress storage must be preserved.
- Current CSS uses a violet/blue palette; the approved direction calls for a restrained forest-green editorial palette. Token migration should be centralized before page-by-page refinements.

## Definition of done
A polished, accessible, responsive **website** that retains the current learning content and functionality and feels consistent across desktop, tablet, and mobile browsers. No app build or app-store deliverable is in scope.
