import type { EmailOtpType } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { createClient } from '../../../lib/supabase/server';

function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/profile';
}

/** Redirect with Referrer-Policy: no-referrer so device_id in the current URL
 *  does not leak to the target page via the Referer header. */
function safeRedirect(url: URL): NextResponse {
  const response = NextResponse.redirect(url);
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = safeNext(searchParams.get('next'));
  const deviceId = searchParams.get('device_id');

  const supabase = await createClient();
  const cookieStore = await cookies();
  const hasCodeVerifier = cookieStore.getAll().some((c) => c.name.endsWith('-code-verifier'));

  let session = null;

  if (code && hasCodeVerifier) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) session = data.session;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) session = data.session;
  }

  // If exchange failed (e.g. token already consumed by email client prefetch),
  // check if the prefetch already established a session in our cookies.
  if (!session) {
    const { data } = await supabase.auth.getSession();
    session = data.session;
  }

  const publicApi = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api';
  const internalApi = process.env.API_INTERNAL_URL ?? publicApi;

  if (deviceId) {
    if (session) {
      // We have a session. Push it to Redis so the original browser can pick it up.
      await fetch(`${internalApi}/auth/session-transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
        }),
      }).catch(() => null);
      // The original tab picks up the session via polling —
      // this (new) tab just needs to confirm and close.
      return safeRedirect(new URL('/auth/success', origin));
    } else if (code && !hasCodeVerifier) {
      // Cross-device: no verifier, so we can't exchange. Push the code to Redis.
      await fetch(`${internalApi}/auth/session-transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          code,
        }),
      }).catch(() => null);

      return safeRedirect(new URL('/auth/success', origin));
    } else {
      // Same browser, code already consumed — the original tab handles auth
      // via polling. Just show the "you can close this tab" page.
      return safeRedirect(new URL('/auth/success', origin));
    }
  }

  if (session) {
    return safeRedirect(new URL(next, origin));
  }

  return safeRedirect(new URL('/login?notice=confirm-signin', origin));
}
