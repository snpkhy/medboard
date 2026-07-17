import { test, expect } from '@playwright/test';

/**
 * Page performance budgets, measured with the browser's Navigation Timing /
 * Paint Timing APIs on a cold navigation.
 *
 * The playwright webServer runs `next dev`, which is unoptimized by design, so
 * these budgets are deliberately loose — they catch order-of-magnitude
 * regressions (an accidental huge bundle, a blocking data fetch on render),
 * not production numbers. Tighten them if this ever runs against `next build`.
 */
const BUDGETS = {
  ttfbMs: 3_000,
  domContentLoadedMs: 6_000,
  firstContentfulPaintMs: 7_000,
  // Dev bundles are unminified and unsplit — ~6-8MB is the current baseline.
  // The budget flags runaway growth (a new heavy dependency), not absolute size.
  transferredKb: 12_288,
};

const PAGES: { name: string; path: string }[] = [
  { name: 'landing', path: '/' },
  { name: 'jobs board', path: '/jobs' },
  { name: 'login', path: '/login' },
];

interface PageMetrics {
  ttfb: number;
  domContentLoaded: number;
  fcp: number | undefined;
  transferredBytes: number;
}

async function collectMetrics(page: import('@playwright/test').Page): Promise<PageMetrics> {
  return page.evaluate(() => {
    const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const fcpEntry = performance
      .getEntriesByType('paint')
      .find((e) => e.name === 'first-contentful-paint');
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const transferredBytes =
      nav.transferSize + resources.reduce((sum, r) => sum + (r.transferSize || 0), 0);
    return {
      ttfb: nav.responseStart - nav.requestStart,
      domContentLoaded: nav.domContentLoadedEventEnd - nav.startTime,
      fcp: fcpEntry?.startTime,
      transferredBytes,
    };
  });
}

test.describe('page performance budgets', () => {
  for (const { name, path } of PAGES) {
    test(`${name} (${path}) stays within budget`, async ({ page }) => {
      // Warm-up hit: `next dev` compiles a route on first request — that's
      // compiler time, not page performance. Measure the second navigation.
      await page.goto(path, { waitUntil: 'load' });
      await page.goto(path, { waitUntil: 'load' });
      const metrics = await collectMetrics(page);

      const summary =
        `${name}: ttfb ${metrics.ttfb.toFixed(0)}ms, ` +
        `DCL ${metrics.domContentLoaded.toFixed(0)}ms, ` +
        `FCP ${metrics.fcp?.toFixed(0) ?? 'n/a'}ms, ` +
        `transferred ${(metrics.transferredBytes / 1024).toFixed(0)}KB`;
      test.info().annotations.push({ type: 'perf', description: summary });
      // eslint-disable-next-line no-console
      console.log(summary);

      expect(metrics.ttfb, 'TTFB').toBeLessThan(BUDGETS.ttfbMs);
      expect(metrics.domContentLoaded, 'DOMContentLoaded').toBeLessThan(
        BUDGETS.domContentLoadedMs,
      );
      if (metrics.fcp !== undefined) {
        expect(metrics.fcp, 'First Contentful Paint').toBeLessThan(
          BUDGETS.firstContentfulPaintMs,
        );
      }
      expect(metrics.transferredBytes / 1024, 'transferred KB').toBeLessThan(
        BUDGETS.transferredKb,
      );
    });
  }
});
