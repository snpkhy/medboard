import { test, expect } from '@playwright/test';

const PROTECTED = ['/dashboard', '/applications', '/profile', '/messages', '/jobs/new'];

test.describe('Protected routes', () => {
  for (const path of PROTECTED) {
    test(`${path} redirects to /login when unauthenticated`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(
        new RegExp(
          `/login\\?next=${encodeURIComponent(path).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
        ),
      );
      await expect(page.getByRole('heading', { name: /^sign in$/i })).toBeVisible();
    });
  }
});
