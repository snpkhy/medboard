'use client';

import { createClient, type Client } from 'graphql-ws';

import { createClient as createSupabaseClient } from '../supabase/client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api';
const WS_URL =
  process.env.NEXT_PUBLIC_API_WS_URL ??
  API_URL.replace(/^http/, 'ws').replace(/\/api\/?$/, '') + '/graphql';

let client: Client | null = null;

export function getWsClient(): Client {
  if (typeof window === 'undefined') {
    throw new Error('ws-client is browser-only; do not use it during SSR');
  }
  client ??= createClient({
    url: WS_URL,
    retryAttempts: 5,
    shouldRetry: () => true,
    /**
     * The socket connects straight to the API origin — a rewrite proxy cannot
     * carry a WebSocket — so the handshake is cross-site and the browser will not
     * attach `sb-access-token`. Send the access token explicitly instead; the API
     * maps it back onto the cookie slot its auth guard already reads.
     *
     * Resolved per connection attempt, so a reconnect after a token refresh uses
     * the fresh token instead of replaying an expired one.
     */
    connectionParams: async () => {
      const {
        data: { session },
      } = await createSupabaseClient().auth.getSession();
      return session?.access_token ? { authToken: session.access_token } : {};
    },
  });
  return client;
}
