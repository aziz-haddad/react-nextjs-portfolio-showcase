# src/ — application code

## Layout

| Folder        | Purpose                                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`        | Next.js routes only. Server Components: prefetch data, set metadata, render a view. No UI logic.                                                                    |
| `views/`      | Page-level **Client Components** (`'use client'`), one folder per page. Receive route params as props (e.g. `id`), never read them from the router.                 |
| `components/` | Reusable UI. Generic over the resource type where possible.                                                                                                         |
| `api/`        | Data layer. `fetch-resource.ts` (isomorphic fetch + `ApiError`), `queries.ts` (keys, `queryOptions`, hooks), `server.ts` (`server-only` prefetch/metadata helpers). |
| `mocks/`      | Fixtures + in-memory `db` shared by MSW (unit tests) and the E2E mock API.                                                                                          |
| `test/`       | Vitest setup (`setup.ts`) and `renderWithProviders` (`test-utils.tsx`).                                                                                             |

## Adding a resource page

1. Type in `types/api/`, fixture in `mocks/data/` and register it in `mocks/db.ts`.
2. Views in `views/<Name>/` using `ResourceTable` / `ResourceDetails` + `useRelatedResources`.
3. Routes `app/<name>/page.tsx` (`prefetchResourceList`) and `app/<name>/[id]/page.tsx`
   (`prefetchResource` + `generateMetadata` via `getResourceTitle`), typed with `PageProps<'/…'>`.
4. Add the entry to `components/NavigationBar/navigation-items.tsx` (drives sidebar and home tiles).
5. Tests: add the list page to `views/list-views.test.tsx` and write a detail test.

## Data fetching rules

- Always build queries from `resourceQueryOptions` / `resourceListQueryOptions` so server prefetch
  and client hooks share query keys. Never hand-write a query key.
- Server-only code imports `server-only` and lives in `api/server.ts` (or other `*.server.ts`).
- Unknown IDs → `notFound()` on the server; other failures are left for the client to retry/show.

## Unit tests (Vitest + React Testing Library)

- Render with `renderWithProviders` from `@/test/test-utils`; import `screen`, etc. from there too.
- Mock the **network** with MSW (`server.use(http.get('*/api/…/', …))`), not modules. Unhandled
  requests fail the test.
- `next/navigation` is mocked globally in `test/setup.ts`; override per test with
  `vi.mocked(usePathname).mockReturnValue('/films')`.
- Query by role/label/text the way users perceive the UI; avoid class names and test IDs
  (antd state classes like `ant-menu-item-selected` are the exception).
- Keep coverage above the thresholds in `vitest.config.ts`.
