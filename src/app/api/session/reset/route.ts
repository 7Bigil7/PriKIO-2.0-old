import { NextResponse } from 'next/server'
import { applySessionCookie, createSessionId } from '@/lib/session'

export async function POST() {
  const newSessionId = createSessionId()
  const response = NextResponse.json({ sessionId: newSessionId })
  applySessionCookie(response, newSessionId)
  return response
}
