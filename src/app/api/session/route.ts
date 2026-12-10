import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { applySessionCookie, createSessionId, getRequestSession } from '@/lib/session'

export async function GET() {
  try {
    const supabase = await createClient()
    const session = await getRequestSession(supabase)

    const resolvedSessionId = session.sessionId || createSessionId()
    const response = NextResponse.json({
      sessionId: resolvedSessionId,
      userId: session.userId,
      isAuthenticated: Boolean(session.userId),
      email: session.email,
    })

    if (!session.sessionId) {
      applySessionCookie(response, resolvedSessionId)
    }

    return response
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to resolve session'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
