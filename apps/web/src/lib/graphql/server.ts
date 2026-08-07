import 'server-only';
import { GraphQLClient } from 'graphql-request';

import { createClient } from '../supabase/server';

import { GRAPHQL_URL } from './client';

export async function createServerGqlClient(): Promise<GraphQLClient> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return new GraphQLClient(GRAPHQL_URL, {
    fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    headers: session?.access_token
      ? { cookie: `sb-access-token=${session.access_token}` }
      : undefined,
  });
}
