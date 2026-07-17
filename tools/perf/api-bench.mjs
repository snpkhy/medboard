/**
 * API performance benchmark (autocannon).
 *
 * Requires a running stack: `pnpm docker:up && pnpm api` (and `pnpm web` for the SSR scenario).
 * Usage:
 *   pnpm perf:api                 # all scenarios, enforce thresholds
 *   PERF_DURATION=10 pnpm perf:api
 *   PERF_SKIP_WEB=1 pnpm perf:api # API-only (skip the Next.js SSR scenario)
 *
 * Thresholds are intentionally generous for a local dev run (dev builds are
 * unoptimized); tighten them once this runs against production builds in CI.
 */
import autocannon from 'autocannon';

const API_URL = process.env.PERF_API_URL ?? 'http://localhost:3001/graphql';
const WEB_URL = process.env.PERF_WEB_URL ?? 'http://localhost:3000';
const DURATION = Number(process.env.PERF_DURATION ?? 8);
const CONNECTIONS = Number(process.env.PERF_CONNECTIONS ?? 10);

const gql = (query, variables) =>
  JSON.stringify(variables ? { query, variables } : { query });

const SCENARIOS = [
  {
    name: 'GraphQL: jobs list (first page)',
    url: API_URL,
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: gql(
      `{ jobs(filter: { limit: 12, offset: 0 }) { total items { id title employerName salaryMin salaryMax specialization city } } }`,
    ),
    thresholds: { p95: 150, p99: 300 },
  },
  {
    name: 'GraphQL: jobs filtered + sorted',
    url: API_URL,
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: gql(
      `{ jobs(filter: { specializations: ["Emergency Medicine", "Cardiology"], sort: SALARY_DESC, salaryMin: 1000, limit: 12 }) { total items { id title } } }`,
    ),
    thresholds: { p95: 150, p99: 300 },
  },
  {
    name: 'GraphQL: full-text search (title/specialty/company)',
    url: API_URL,
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: gql(`{ jobs(filter: { query: "nurse", limit: 12 }) { total items { id title } } }`),
    thresholds: { p95: 200, p99: 400 },
  },
  ...(process.env.PERF_SKIP_WEB
    ? []
    : [
        {
          name: 'Web SSR: /jobs page',
          url: `${WEB_URL}/jobs`,
          method: 'GET',
          // Dev-mode Next.js is slow by design; this guards against regressions
          // an order of magnitude out, not against absolute production numbers.
          thresholds: { p95: 1500, p99: 3000 },
        },
      ]),
];

function fmt(ms) {
  return `${ms.toFixed(1)}ms`;
}

async function runScenario(scenario) {
  const result = await autocannon({
    url: scenario.url,
    method: scenario.method,
    headers: scenario.headers,
    body: scenario.body,
    connections: CONNECTIONS,
    duration: DURATION,
  });

  const { p50, p97_5, p99 } = result.latency;
  const p95 = result.latency.p95 ?? p97_5;
  const rps = result.requests.average;
  const non2xx = result.non2xx;

  const failures = [];
  if (non2xx > 0) failures.push(`${non2xx} non-2xx responses`);
  if (p95 > scenario.thresholds.p95)
    failures.push(`p95 ${fmt(p95)} > ${scenario.thresholds.p95}ms`);
  if (p99 > scenario.thresholds.p99)
    failures.push(`p99 ${fmt(p99)} > ${scenario.thresholds.p99}ms`);

  const status = failures.length === 0 ? 'PASS' : 'FAIL';
  console.log(
    `\n[${status}] ${scenario.name}\n` +
      `       req/s avg: ${rps.toFixed(0)}   latency p50: ${fmt(p50)}  p95: ${fmt(p95)}  p99: ${fmt(p99)}` +
      (failures.length ? `\n       ⚠ ${failures.join('; ')}` : ''),
  );
  return failures.length === 0;
}

console.log(
  `API perf bench — ${CONNECTIONS} connections × ${DURATION}s per scenario\n` +
    `API: ${API_URL}${process.env.PERF_SKIP_WEB ? '' : `  Web: ${WEB_URL}`}`,
);

let allPassed = true;
for (const scenario of SCENARIOS) {
  const passed = await runScenario(scenario);
  allPassed = allPassed && passed;
}

console.log(allPassed ? '\nAll perf scenarios passed.' : '\nSome perf scenarios FAILED.');
process.exit(allPassed ? 0 : 1);
