import { GraphQLClient } from 'graphql-request';
import { createClient as createSupabaseClient } from '../supabase/client';
import { createClient as createSupabaseServerClient } from '../supabase/server';

const GRAPHQL_API_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:3001/graphql';

export async function getAuthorizedClient(): Promise<GraphQLClient> {
  const headers: Record<string, string> = {};

  if (typeof window === 'undefined') {
    const supabase = await createSupabaseServerClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }
  } else {
    const supabase = createSupabaseClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }
  }

  return new GraphQLClient(GRAPHQL_API_URL, {
    headers,
  });
}

export const gqlClient = new GraphQLClient(GRAPHQL_API_URL);
