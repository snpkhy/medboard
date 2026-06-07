import 'server-only';
import { GraphQLClient } from 'graphql-request';

import { createClient } from '../supabase/server';
import { GRAPHQL_URL } from './client';

/**
 * GraphQL client for Server Components. Browser cookies do not ride along on
 * server-side fetches (`credentials: 'include'` is a browser concept), so the
 * Supabase access token is read from the server session and forwarded as the
 * `sb-access-token` cookie the API guard expects.
 */
export async function createServerGqlClient(): Promise<GraphQLClient> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return new GraphQLClient(GRAPHQL_URL, {
    headers: session?.access_token
      ? { cookie: `sb-access-token=${session.access_token}` }
      : undefined,
  });
}
