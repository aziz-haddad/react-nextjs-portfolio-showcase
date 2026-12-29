# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor, Copilot, …) working in this repo.
Folder-specific rules live in nested `AGENTS.md` files (`src/`, `e2e/`); the closest one wins.

## Project

Portfolio project: a Star Wars encyclopedia on **Next.js 16 (App Router) + React 19 + TypeScript**,
data from SWAPI via **TanStack Query**, UI with **Ant Design 6**. Code quality and tests are part
of the deliverable, so keep changes idiomatic, typed and covered.

## Commands

```bash
npm run dev            # dev server on :3000
npm run lint           # Biome (lint + format + import order) — must pass
npm run lint:fix       # auto-fix
npm run typecheck      # next typegen && tsc --noEmit — must pass
npm run test:run       # Vitest once
npm run test:coverage  # Vitest + coverage thresholds (CI runs this)
npm run test:e2e       # Playwright; builds into .next-e2e and starts the mock API itself
npm run build          # production build
```

Before finishing a task, run: `npm run lint && npm run typecheck && npm run test:run`.
Run `npm run test:e2e` when you touch routing, rendering mode, layout or navigation.

## Conventions

- **Imports:** use the `@/` alias for anything under `src/`; relative imports only within the same
  feature folder. Use `import type` for types (Biome enforces `useImportType`).
- **Formatting:** Biome — single quotes, semicolons, 2 spaces, 100 columns. Don't add Prettier/ESLint.
- **TypeScript:** strict; no `any`, avoid non-null assertions (`!`). Prefer generics over casts.
- **Components:** function components, default export per component file, `PascalCase` folder with
  `Component.tsx` and `Component.test.tsx` side by side.
- **Styling:** antd components + theme tokens (`src/theme/starwarsTheme.ts`) first, then CSS Modules
  using antd CSS variables (`var(--ant-…)`). Keep `src/app/globals.css` minimal; no hard-coded colours
  where a token exists.
- **SVG icons:** import with `?react` (`import Icon from '@/assets/x.svg?react'`). Use
  `currentColor` for fills/strokes so icons follow the theme; put `fill="none"` on child elements,
  not the root, because CSS `fill: currentColor` overrides root presentation attributes.
- **Accessibility:** one `h1` per page; antd `Layout.Content` already renders `<main>` — don't add
  another. Label icon-only controls and spinners.

## Don'ts

- Don't create `src/pages/` — Next.js would treat it as the Pages Router. Page-level components live in `src/views/`.
- Don't add a root `app/loading.tsx`: streaming starts before `notFound()` runs, turning 404s into 200s
  and hiding SSR content without JavaScript (an E2E test guards this).
- Don't commit `.env` (only `.env.example`) or build output (`.next`, `.next-e2e`, reports).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
