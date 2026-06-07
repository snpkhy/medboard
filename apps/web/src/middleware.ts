import { NextResponse, type NextRequest } from 'next/server'
import type { CookieOptions } from '@supabase/ssr'

const protectedRoutes = ['/jobs/new', '/dashboard', '/applications', '/profile', '/messages']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if this is a protected route before doing any auth work
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))

  if (!isProtectedRoute) {
    return NextResponse.next()
  }

  // Fail loudly if Supabase credentials are not set
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required for protected routes')
  }

  const { createServerClient } = await import('@supabase/ssr')

  // Cookies the Supabase client wants persisted (e.g. after a token refresh).
  // Collected here and applied to the final response, which is created only
  // after all request-cookie mutations so Server Components see them too.
  const pendingCookies: Array<{ name: string; value: string; options: CookieOptions }> = []

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          pendingCookies.push(...cookiesToSet)
        },
      },
    }
  )

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Route protection
  if (isProtectedRoute && !user) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Sync access token to 'sb-access-token' for the NestJS API Guard.
  // Set on the *request* first so Server Components rendering on this very
  // request can already forward it — not only the next navigation.
  const accessToken = user && !error ? session?.access_token : undefined
  if (accessToken) {
    request.cookies.set('sb-access-token', accessToken)
  } else {
    request.cookies.delete('sb-access-token')
  }

  const supabaseResponse = NextResponse.next({ request })

  pendingCookies.forEach(({ name, value, options }) =>
    supabaseResponse.cookies.set(name, value, options)
  )

  if (accessToken) {
    supabaseResponse.cookies.set('sb-access-token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
  } else {
    supabaseResponse.cookies.delete('sb-access-token')
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
