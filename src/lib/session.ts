import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionId,
  isConfiguredSupabase,
  isValidSessionId,
} from '@/lib/session-constants'

export {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionId,
  isConfiguredSupabase,
  isValidSessionId,
}

export function applySessionCookie(response: NextResponse, sessionId: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export interface RequestSession {
  sessionId: string | null
  userId: string | null
  email: string | null
}

/**
 * Reads the current user's session ID cookie and authenticated Supabase user ID.
 */
export async function getRequestSession(supabase: SupabaseClient): Promise<RequestSession> {
  const cookieStore = await cookies()
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value
  const sessionId = isValidSessionId(rawCookie) ? rawCookie : null

  let userId: string | null = null
  let email: string | null = null

  if (isConfiguredSupabase()) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        userId = user.id
        email = user.email ?? null
      }
    } catch {
      // Guest session when Supabase auth lookup is unavailable or unauthenticated
    }
  }

  return { sessionId, userId, email }
}

/**
 * Checks whether the current request session owns the given print job.
 */
export function ownsPrintJob(
  job: { session_id?: string | null; user_id?: string | null },
  session: RequestSession
): boolean {
  if (session.userId && job.user_id && job.user_id === session.userId) {
    return true
  }
  if (session.sessionId && job.session_id && job.session_id === session.sessionId) {
    return true
  }
  return false
}
