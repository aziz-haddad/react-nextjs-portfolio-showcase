import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const MOCK_API_PORT = 4010;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  expect: { timeout: 10_000 },
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'npm run mock-api',
      url: `http://localhost:${MOCK_API_PORT}/health`,
      env: { MOCK_API_PORT: String(MOCK_API_PORT) },
      reuseExistingServer: !isCI,
    },
    {
      // Always test the production build: `next dev` compiles routes on first hit, which makes
      // navigation timing (and therefore tests) non-deterministic.
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      env: {
        NEXT_PUBLIC_API_BASE_URL: `http://localhost:${MOCK_API_PORT}/api`,
        NEXT_DIST_DIR: '.next-e2e',
      },
      reuseExistingServer: !isCI,
      timeout: 180_000,
    },
  ],
});
