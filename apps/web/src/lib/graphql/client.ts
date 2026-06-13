import { GraphQLClient } from 'graphql-request';

const toGraphqlUrl = (apiUrl: string) => apiUrl.replace(/\/api\/?$/, '') + '/graphql';

function resolveGraphqlUrl(): string {
  const publicApi = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api';
  const publicGraphql = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? toGraphqlUrl(publicApi);

  // Browser: the public URL (inlined at build time) is what the host can reach.
  if (typeof window !== 'undefined') return publicGraphql;

  // Server (SSR / RSC): in Docker the API answers on its service name, not on
  // the browser's localhost. Falls back to the public URL for local dev.
  const internalApi = process.env.API_INTERNAL_URL ?? publicApi;
  return process.env.GRAPHQL_INTERNAL_URL ?? toGraphqlUrl(internalApi);
}

export const GRAPHQL_URL = resolveGraphqlUrl();

export const gqlClient = new GraphQLClient(GRAPHQL_URL, {
  credentials: 'include',
});
