import 'server-only';
import { GraphQLClient } from 'graphql-request';
import { cookies } from 'next/headers';

import { createClient } from '../supabase/server';

import { GRAPHQL_URL } from './client';

export async function createServerGqlClient(): Promise<GraphQLClient> {
  const cookieStore = await cookies();
  const rawSbToken = cookieStore.get('sb-access-token')?.value;

  const cookiePairs = cookieStore.getAll().map((c) => `${c.name}=${c.value}`);

  let token = rawSbToken;
  if (!token) {
    try {
      const supabase = await createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      token = session?.access_token;
    } catch {
      // Ignored
    }
  }

  if (token && !cookiePairs.some((p) => p.startsWith('sb-access-token='))) {
    cookiePairs.push(`sb-access-token=${token}`);
  }

  const cookieHeader = cookiePairs.length > 0 ? cookiePairs.join('; ') : undefined;

  return new GraphQLClient(GRAPHQL_URL, {
    fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    headers: cookieHeader ? { cookie: cookieHeader } : undefined,
  });
}
