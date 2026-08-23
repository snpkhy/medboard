// @ts-check
const { composePlugins, withNx } = require('@nx/next');

/**
 * Where the browser's `/graphql` requests are forwarded.
 *
 * The browser must not call the API's origin directly: `sb-access-token` is a
 * host-only `SameSite=Lax` cookie set by the web app, and platform domains
 * (`vercel.app`, `onrender.com`) are on the Public Suffix List, so a cookie can
 * never be shared across them. Proxying keeps authenticated requests
 * same-origin; Next forwards the Cookie header upstream.
 *
 * Local dev uses the same rewrite so there is only one code path to reason about.
 */
function graphqlUpstream() {
  const explicit = process.env.GRAPHQL_INTERNAL_URL;
  if (explicit) return explicit;

  const api =
    process.env.API_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    'http://127.0.0.1:3001/api';
  return api.replace(/\/api\/?$/, '') + '/graphql';
}

/**
 * `standalone` produces a self-contained server bundle for the Docker / long-lived
 * host path. Vercel compiles its own serverless output, so it must receive the
 * regular Next.js output. OpenNext, on the other hand, explicitly enables the
 * standalone build mode while transforming the app for Workers.
 */
function resolveOutput() {
  if (process.env.VERCEL) return undefined;
  return process.env.NEXT_PRIVATE_STANDALONE === 'true' || process.platform !== 'win32'
    ? 'standalone'
    : undefined;
}

/** @type {import('@nx/next/plugins/with-nx').WithNxOptions} */
const nextConfig = {
  nx: { svgr: false },
  reactStrictMode: true,
  output: resolveOutput(),
  experimental: {},
  async rewrites() {
    return [{ source: '/graphql', destination: graphqlUpstream() }];
  },
};

module.exports = composePlugins(withNx)(nextConfig);
