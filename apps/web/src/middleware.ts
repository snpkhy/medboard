import type { CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const protectedRoutes = [
  '/jobs/new',
  '/dashboard',
  '/applications',
  '/profile',
  '/messages',
  '/saved',
  '/doctors',
];
const protectedRoutePatterns = [/^\/jobs\/[^/]+\/edit$/];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute =
    protectedRoutes.some((route) => pathname.startsWith(route)) ||
    protectedRoutePatterns.some((pattern) => pattern.test(pathname));

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  const supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required for protected routes',
    );
  }

  const { createServerClient } = await import('@supabase/ssr');

  const pendingCookies: { name: string; value: string; options: CookieOptions }[] = [];

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        pendingCookies.push(...cookiesToSet);
      },
    },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (isProtectedRoute && !user) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  const accessToken = user && !error ? session?.access_token : undefined;
  if (accessToken) {
    request.cookies.set('sb-access-token', accessToken);
  } else {
    request.cookies.delete('sb-access-token');
  }

  const supabaseResponse = NextResponse.next({ request });

  pendingCookies.forEach(({ name, value, options }) =>
    supabaseResponse.cookies.set(name, value, options),
  );

  if (accessToken) {
    supabaseResponse.cookies.set('sb-access-token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  } else {
    supabaseResponse.cookies.delete('sb-access-token');
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
