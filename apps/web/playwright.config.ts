import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

/**
 * Self-contained e2e: Playwright boots its own Next dev server on a dedicated
 * port. The covered routes (/, /login, /register, /jobs, protected redirects)
 * do not require the API or a real Supabase project — public pages skip the
 * middleware, /jobs degrades gracefully when the API is down, and the auth
 * guard only needs placeholder Supabase env to evaluate the no-session path.
 */
export default defineConfig({
  testDir: './e2e',
  // perf.spec.ts is a local benchmark (run via `pnpm perf:web`, which sets
  // RUN_PERF); its budgets depend on a full stack + machine, so it's excluded
  // from the functional e2e run that CI executes.
  testIgnore: process.env.RUN_PERF ? [] : ['**/perf.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_API_URL: 'http://localhost:3001/api',
      NEXT_PUBLIC_SUPABASE_URL: 'http://localhost:54321',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
    },
  },
});
