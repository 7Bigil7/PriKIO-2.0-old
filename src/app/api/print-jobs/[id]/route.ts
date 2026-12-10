import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getRequestSession, ownsPrintJob } from '@/lib/session'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const supabase = await createClient()
    const session = await getRequestSession(supabase)

    const { data: job, error } = await supabase
      .from('print_jobs')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !job) {
      return NextResponse.json({ error: 'Print job not found' }, { status: 404 })
    }

    if (!ownsPrintJob(job, session)) {
      return NextResponse.json({ error: 'Forbidden: print job belongs to another session' }, { status: 403 })
    }

    return NextResponse.json({
      data: job
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
