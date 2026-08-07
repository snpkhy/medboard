import { GraphQLClient } from 'graphql-request';

const toGraphqlUrl = (apiUrl: string) => apiUrl.replace(/\/api\/?$/, '') + '/graphql';

/**
 * Same-origin path handled by the `/graphql` rewrite in `next.config.js`.
 *
 * The browser deliberately does not talk to the API's own origin: `sb-access-token`
 * is host-only and `SameSite=Lax`, and web/API live on separate Public Suffix List
 * domains in production (`vercel.app` vs `onrender.com`), so the cookie would never
 * be sent and every authenticated request would 401.
 */
const BROWSER_GRAPHQL_PATH = '/graphql';

function resolveGraphqlUrl(): string {
  // Absolute, not just the path: graphql-request runs the endpoint through
  // `new URL()`, which rejects a bare path with "Failed to construct 'URL'".
  // Building it from the current origin keeps the request same-origin, so the
  // rewrite and the cookie still work.
  if (typeof window !== 'undefined') return `${window.location.origin}${BROWSER_GRAPHQL_PATH}`;

  // Server (SSR / RSC) calls the API directly and forwards the cookie itself
  // (see lib/graphql/server.ts), so it uses the internal address.
  const publicApi = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api';
  const internalApi = process.env.API_INTERNAL_URL ?? publicApi;
  return process.env.GRAPHQL_INTERNAL_URL ?? toGraphqlUrl(internalApi);
}

export const GRAPHQL_URL = resolveGraphqlUrl();

export const gqlClient = new GraphQLClient(GRAPHQL_URL, {
  credentials: 'include',
  fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
});
