import { test, expect } from '@playwright/test';

/**
 * Production smoke. Every assertion here maps to a deployment failure that has
 * actually happened on this project and that no local test can catch:
 *
 *   - a standalone Next build on the edge platform deploys "successfully" and then 404s on
 *     every path (fixed in 534e294) → "landing page renders"
 *   - a wrong/missing API_INTERNAL_URL makes the /graphql rewrite point nowhere,
 *     so the browser's queries fail while the pages still render (1503d68)
 *     → "same-origin /graphql reaches the API"
 *   - missing NEXT_PUBLIC_SUPABASE_* means the middleware cannot evaluate a
 *     session and protected routes stop guarding → "protected route redirects"
 */
test.describe('Production smoke', () => {
  test('landing page renders', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status(), 'landing must not 404/500').toBeLessThan(400);

    await expect(page.getByRole('heading', { name: /healthcare finds its people/i })).toBeVisible();
  });

  test('same-origin /graphql reaches the API', async ({ request }) => {
    // The browser never calls the API origin directly — it goes through the
    // rewrite in next.config.js. Hitting it here proves the whole chain:
    // Vercel → rewrite → Render → Postgres.
    const res = await request.post('/graphql', {
      data: { query: '{ jobs { total } }' },
    });

    expect(res.status(), await res.text()).toBe(200);

    const body = await res.json();
    expect(body.errors, `GraphQL returned errors: ${JSON.stringify(body.errors)}`).toBeUndefined();
    expect(typeof body.data?.jobs?.total).toBe('number');
  });

  test('jobs board renders server-side', async ({ page }) => {
    // /jobs is a server component that awaits the API, so this fails whenever
    // the API is asleep or unreachable from the Worker runtime.
    const response = await page.goto('/jobs');
    expect(response?.status()).toBeLessThan(400);

    await expect(page.getByRole('heading', { name: /open positions/i })).toBeVisible();
  });

  test('protected route redirects to /login', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login/);
  });
});
