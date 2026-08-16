import type { EmailOtpType } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { createClient } from '../../../lib/supabase/server';

function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/profile';
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = safeNext(searchParams.get('next'));
  const deviceId = searchParams.get('device_id');

  const supabase = createClient();
  const cookieStore = cookies();
  const hasCodeVerifier = cookieStore.getAll().some((c) => c.name.endsWith('-code-verifier'));

  let session = null;

  if (code && hasCodeVerifier) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) session = data.session;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) session = data.session;
  }

  const publicApi = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api';
  const internalApi = process.env.API_INTERNAL_URL ?? publicApi;

  if (deviceId) {
    if (session) {
      await fetch(`${internalApi}/auth/session-transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
        }),
      }).catch(() => null);

      return NextResponse.redirect(new URL('/auth/success', origin));
    } else if (code && !hasCodeVerifier) {
      await fetch(`${internalApi}/auth/session-transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          code,
        }),
      }).catch(() => null);

      return NextResponse.redirect(new URL('/auth/success', origin));
    }
  }

  if (session) {
    return NextResponse.redirect(new URL(next, origin));
  }

  return NextResponse.redirect(new URL('/login?notice=confirm-signin', origin));
}
