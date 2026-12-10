export const SESSION_COOKIE_NAME = 'prikio_session_id'
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 days

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isValidSessionId(value: string | undefined | null): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value)
}

export function createSessionId(): string {
  return crypto.randomUUID()
}

export function isConfiguredSupabase(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return Boolean(url && !url.includes('dummy'))
}
