'use client';

import { createClient, type Client } from 'graphql-ws';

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
  });
  return client;
}
