# e2e/ — Playwright end-to-end tests

- Specs run against a **production build** (`next build && next start` on :3100, output in
  `.next-e2e`) and a SWAPI-compatible mock server (`e2e/mock-api/server.ts`, :4010) fed by
  `src/mocks/db.ts`. Both are started by `playwright.config.ts` — don't start them manually.
- Server-side fetches can't be intercepted with `page.route()`; change fixtures in `src/mocks/data`
  instead (this also affects unit tests — keep both green).
- Projects: `chromium` (desktop) and `mobile` (Pixel 7). Skip desktop-only behaviour with
  `test.skip(({ isMobile }) => isMobile, 'reason')`.
- Use web-first assertions (`await expect(locator).toBeVisible()`), role-based locators, and scope
  ambiguous links to a landmark (`page.getByRole('main')` vs the sidebar `navigation`).
- Never use fixed `waitForTimeout` in committed specs.
