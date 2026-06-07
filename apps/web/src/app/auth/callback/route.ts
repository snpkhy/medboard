import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';

import { createClient } from '../../../lib/supabase/server';

/** Only allow same-origin relative paths to prevent open redirects. */
function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/profile';
}

/**
 * Auth callback for Supabase email links (sign-up confirmation, magic link,
 * password recovery). Exchanges the code for a session so the user lands
 * already signed in, then redirects to `next` (defaults to /profile).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = safeNext(searchParams.get('next'));

  const supabase = createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }

  // The email may already be confirmed but the session could not be created
  // (e.g. the link was opened in a different browser, so the PKCE verifier
  // cookie is missing). Fall back to a manual sign-in with a friendly notice.
  return NextResponse.redirect(new URL('/login?notice=confirm-signin', origin));
}
