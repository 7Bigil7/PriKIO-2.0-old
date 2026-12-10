import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { applySessionCookie, createSessionId } from '@/lib/session'

export async function POST() {
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    const newSessionId = createSessionId()
    const response = NextResponse.json({
      data: 'Logged out successfully',
      sessionId: newSessionId,
    })
    applySessionCookie(response, newSessionId)
    return response
  } catch (err: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
