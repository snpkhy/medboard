#!/usr/bin/env node
/**
 * Post-deploy smoke test for the API.
 *
 * Runs against the real deployed service, so it is the last thing standing
 * between a green build and a broken production. It deliberately checks the
 * three things a unit test cannot:
 *
 *   1. the process booted at all (Render refuses to start without WEB_ORIGIN /
 *      REDIS_URL, and that failure only shows up here)
 *   2. the database is reachable and migrated — `{ jobs { total } }` is the
 *      only public query that goes all the way to Postgres
 *   3. NODE_ENV=production is really in effect, i.e. Apollo is not attaching
 *      stack traces to error responses
 *
 * Usage: node tools/smoke/api-smoke.mjs https://<service>.onrender.com
 *
 * Free Render instances spin down after 15 minutes and take ~1 minute to wake,
 * and a fresh deploy needs a moment to bind the port, so every request is
 * retried with backoff before being called a failure.
 */

const base = (process.argv[2] ?? '').replace(/\/+$/, '');
if (!base) {
  console.error('usage: node tools/smoke/api-smoke.mjs <api-base-url>');
  process.exit(2);
}

// Overridable so the script can be exercised quickly by hand
// (SMOKE_ATTEMPTS=1 SMOKE_BACKOFF_MS=0 node tools/smoke/api-smoke.mjs <url>).
const ATTEMPTS = Number(process.env.SMOKE_ATTEMPTS ?? 10);
const BACKOFF_MS = Number(process.env.SMOKE_BACKOFF_MS ?? 15_000);
const REQUEST_TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS ?? 30_000);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch with a hard timeout — a hung socket should retry, not stall the job. */
async function once(url, init) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Retries until `check` returns without throwing. `check` owns the assertion so
 * a 200 with the wrong body is retried too — during a rolling deploy the old
 * instance can still answer for a few seconds.
 */
async function withRetry(label, run, check) {
  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const result = await run();
      await check(result);
      console.log(`✓ ${label} (attempt ${attempt})`);
      return result;
    } catch (err) {
      lastError = err;
      console.log(`… ${label} not ready (attempt ${attempt}/${ATTEMPTS}): ${err.message}`);
      if (attempt < ATTEMPTS) await sleep(BACKOFF_MS);
    }
  }
  throw new Error(`${label} failed after ${ATTEMPTS} attempts: ${lastError?.message}`);
}

/** 1. The service is up. /api/docs is Render's configured health check path. */
async function checkHealth() {
  await withRetry(
    'health /api/docs',
    () => once(`${base}/api/docs`),
    (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
  );
}

/** 2. GraphQL answers and Postgres is reachable and migrated. */
async function checkGraphql() {
  await withRetry(
    'graphql { jobs { total } }',
    () =>
      once(`${base}/graphql`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: '{ jobs { total } }' }),
      }),
    async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      if (body.errors) throw new Error(`GraphQL errors: ${JSON.stringify(body.errors)}`);
      if (typeof body.data?.jobs?.total !== 'number') {
        throw new Error(`unexpected body: ${JSON.stringify(body).slice(0, 300)}`);
      }
      console.log(`  jobs.total = ${body.data.jobs.total}`);
    },
  );
}

/**
 * 3. Errors do not leak internals. If NODE_ENV is not `production` on the
 * instance, Apollo attaches `extensions.stacktrace` to every error — this is
 * the only place that misconfiguration is observable.
 */
async function checkNoStackTraceLeak() {
  const res = await once(`${base}/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: '{ thisFieldDoesNotExist }' }),
  });
  const text = await res.text();
  if (/stacktrace/i.test(text)) {
    throw new Error(
      'error responses include a stack trace — NODE_ENV is not "production" on the deployed API',
    );
  }
  console.log('✓ error responses carry no stack traces');
}

const started = Date.now();
try {
  console.log(`Smoke-testing API at ${base}`);
  await checkHealth();
  await checkGraphql();
  await checkNoStackTraceLeak();
  console.log(`\nAPI smoke passed in ${Math.round((Date.now() - started) / 1000)}s`);
} catch (err) {
  console.error(`\n✗ API smoke FAILED: ${err.message}`);
  process.exit(1);
}
