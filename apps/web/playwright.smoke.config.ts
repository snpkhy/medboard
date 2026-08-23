import { defineConfig, devices } from '@playwright/test';

/**
 * Post-deploy smoke run against the real production URL.
 *
 * Distinct from playwright.config.ts in two ways that matter: there is no
 * `webServer` (the target is already deployed, we must not boot a local one),
 * and the suite is deliberately tiny — it proves the deployment is alive and
 * wired to the API, not that features are correct. Feature coverage belongs in
 * the e2e run that gates the merge.
 *
 * Usage: SMOKE_BASE_URL=https://<web-origin> pnpm smoke:web
 */
const baseURL = process.env.SMOKE_BASE_URL;

if (!baseURL) {
  throw new Error('SMOKE_BASE_URL is required (the deployed web origin to smoke-test)');
}

export default defineConfig({
  testDir: './e2e-smoke',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A just-deployed Worker can cold-start, and the /jobs server component
  // awaits a Render API that may itself be waking up.
  retries: 3,
  workers: 1,
  timeout: 60_000,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
