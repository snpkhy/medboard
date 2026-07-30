import { test, expect } from '@playwright/test';

test.describe('Landing page', () => {
  test('renders the hero and primary CTAs', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /healthcare finds its people/i })).toBeVisible();

    // Logged-out header actions (rendered after client auth resolves).
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get started' })).toBeVisible();

    // Hero CTAs.
    await expect(page.getByRole('link', { name: /find a job/i }).first()).toBeVisible();
  });

  test('navigates to the jobs board from the hero', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('link', { name: /find a job/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/jobs/);
    await expect(page.getByRole('heading', { name: /open positions/i })).toBeVisible();
  });

  test('"Sign in" leads to the login page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /^sign in$/i })).toBeVisible();
  });
});
