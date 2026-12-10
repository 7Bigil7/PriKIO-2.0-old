import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionId,
  isConfiguredSupabase,
  isValidSessionId,
} from '@/lib/session-constants'

export async function updateSession(request: NextRequest) {
  const existingSessionId = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const needsNewSessionCookie = !isValidSessionId(existingSessionId)
  const sessionId = needsNewSessionCookie ? createSessionId() : existingSessionId

  // Make the session ID immediately readable by Server Components & Route Handlers in this request
  if (needsNewSessionCookie) {
    request.cookies.set(SESSION_COOKIE_NAME, sessionId)
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-key',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh Supabase auth session cookies if Supabase is configured
  if (isConfiguredSupabase()) {
    await supabase.auth.getUser()
  }

  if (needsNewSessionCookie) {
    supabaseResponse.cookies.set(SESSION_COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_MAX_AGE_SECONDS,
    })
  }

  return supabaseResponse
}
