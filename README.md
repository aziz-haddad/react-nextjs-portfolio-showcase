# React · Next.js · TypeScript: Portfolio Showcase

[![CI](https://github.com/aziz-haddad/react-nextjs-portfolio-showcase/actions/workflows/ci.yml/badge.svg)](https://github.com/aziz-haddad/react-nextjs-portfolio-showcase/actions/workflows/ci.yml)

A **Star Wars encyclopedia** built as a portfolio project for job applications. It shows how I
build, structure, and test a production-style frontend with **React 19, TypeScript, Next.js 16
(App Router)**, and a layered test suite (**Vitest + React Testing Library + MSW + Playwright**).

The data comes from the public [Star Wars API](https://swapi.py4e.com/). You can browse films,
characters, planets, starships, vehicles, and species, and follow the links between them.

---

## What this project demonstrates

| Area                   | What to look at                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js App Router** | Server Components prefetch data and stream it to Client Components through TanStack Query's `HydrationBoundary`, so pages arrive with data already in the HTML. Also covered: `generateMetadata` for per-page titles, ISR with `revalidate`, `notFound()` returning a real HTTP 404, `error.tsx`, `next/font`, typed `PageProps<'/route/[id]'>`. See [`src/app`](src/app) and [`src/api/server.ts`](src/api/server.ts). |
| **React + TypeScript** | Generic, type-safe components (`ResourceTable<T>`, `RelatedResourcesEntry<T>` only accepts string keys of `T` as `titleProp`), a query-key factory, and reusable hooks (`useRelatedResources`). Runs under strict TS with `verbatimModuleSyntax`.                                                                                                                                                                       |
| **Data fetching**      | One set of `queryOptions` shared by server prefetching and client hooks, so both always hit the same cache entry. Also: request deduplication with React `cache`, a typed `ApiError`, and `keepPreviousData` pagination.                                                                                                                                                                                                |
| **Testing**            | 128 unit/integration tests (≈97% line coverage, thresholds enforced) mock the network with **MSW** instead of mocking modules. 15 **Playwright** E2E scenarios run on desktop and mobile against a production build, including a no-JavaScript check that pages are really server-rendered.                                                                                                                             |
| **Accessibility**      | Landmarks (`nav`, a single `main`), one `h1` per page, labelled spinners, keyboard-reachable tiles with a visible focus ring, and an `html lang` attribute. Accessible queries (`getByRole`) are used throughout the tests.                                                                                                                                                                                             |
| **Tooling**            | **Biome** (lint + format + import sorting in one fast tool), Husky + lint-staged pre-commit hooks, a GitHub Actions CI with separate quality and E2E jobs, and `AGENTS.md` files for AI-assisted development.                                                                                                                                                                                                           |

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9
- **Data:** TanStack Query 5 (SSR prefetch + hydration)
- **UI:** Ant Design 6 with a custom dark "Star Wars" theme, CSS Modules, SVGR icons
- **Testing:** Vitest, React Testing Library, user-event, MSW 3, Playwright
- **Quality:** Biome, Husky, lint-staged, GitHub Actions

## Getting started

Requires **Node.js ≥ 20.9**.

```bash
npm install
cp .env.example .env    # optional: the public SWAPI is the default
npm run dev             # http://localhost:3000
```

## Scripts

| Command                             | Description                                                         |
| ----------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                       | Start the dev server (Turbopack)                                    |
| `npm run build` / `npm start`       | Production build / serve it                                         |
| `npm run lint` / `npm run lint:fix` | Biome lint + format check / auto-fix                                |
| `npm run typecheck`                 | Generate Next route types and run `tsc`                             |
| `npm test`                          | Vitest in watch mode                                                |
| `npm run test:coverage`             | Unit tests once, with coverage thresholds                           |
| `npm run test:e2e`                  | Playwright E2E (builds the app and starts a mock API automatically) |
| `npm run test:e2e:ui`               | Playwright UI mode                                                  |

> First E2E run: `npx playwright install chromium`.

## Architecture

```
src/
├── app/            # Next.js routes: thin Server Components that prefetch and render a view
│   └── films/[filmId]/page.tsx   → prefetchResource() → <HydrationBoundary><FilmDetail id /></…>
├── views/          # Page-level Client Components (one folder per page, tests alongside)
├── components/     # Reusable UI: ResourceTable, ResourceDetails, RelatedResourcesEntry, …
├── api/
│   ├── fetch-resource.ts   # fetch wrapper + ApiError (isomorphic)
│   ├── queries.ts          # query-key factory, queryOptions, hooks (shared server/client)
│   ├── server.ts           # server-only prefetch + metadata helpers (React cache, notFound)
│   └── get-query-client.ts # per-request client on the server, singleton in the browser
├── mocks/          # Fixture data + in-memory db used by MSW (unit) and the E2E mock API
├── test/           # Vitest setup and render helpers
├── providers/      # QueryClientProvider + antd ConfigProvider
└── theme/          # antd design tokens
e2e/                # Playwright specs + a small SWAPI-compatible mock server
```

### How a request flows

1. A request hits `/films/1`. The route's Server Component calls `prefetchResource('films', '1')`.
2. The data is fetched once on the server (deduplicated with `generateMetadata` through React
   `cache`) and written into a fresh per-request `QueryClient`. Unknown IDs call `notFound()` and
   return a real 404.
3. The dehydrated cache goes to the client through `HydrationBoundary`. `FilmDetail` calls
   `useResource('films', '1')` with the same query key, so it renders right away with no loading
   state.
4. Related resources (characters, planets, …) load in parallel on the client with `useQueries`.

### Testing strategy

- **Unit / integration (Vitest + RTL):** components render inside real providers. The network is
  mocked at the HTTP layer with **MSW**, so tests run the real fetch → query → render path. Error,
  loading, empty, pagination, and sorting states are covered.
- **E2E (Playwright):** runs against `next build && next start`, with a small Node mock API
  standing in for SWAPI. The mock API is needed because Next fetches on the server too, where
  `page.route()` can't intercept. Specs cover navigation, cross-resource linking, 404 status codes,
  sorting, keyboard access, and that pages render with JavaScript disabled.

## Design decisions

- **Why prefetch with TanStack Query and not only `fetch` in Server Components?** Detail pages
  load many related resources on demand, and lists paginate on the client. Hydrating the query
  cache gives server-rendered first paint _and_ client-side caching, retries, and pagination.
- **Why Biome instead of ESLint + Prettier?** One dependency and one config, roughly 10–100× faster.
  Its React, Next, and test rule domains cover what this project needs.
- **Why a separate E2E build directory?** E2E builds inline the mock API URL. Building into
  `.next-e2e` keeps them from overwriting a real `.next` build.

---

Built by **Aziz Haddad**. Feedback welcome!
