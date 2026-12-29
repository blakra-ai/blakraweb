/**
 * The free project brief signup (double opt-in, server/contact/server.mjs /api/subscribe).
 * Same bot rules as the contact form, a shorter minimum time: one field is quick to fill.
 */
import { EMAIL, limits } from './contact'

export const signupMinMs = 1500

export type SignupError = 'email' | 'emailFormat'

export function validateSignup(email: string): SignupError | null {
  const e = email.trim()
  if (!e) return 'email'
  if (e.length > limits.email || !EMAIL.test(e)) return 'emailFormat'
  return null
}

export type SignupResult = 'sent' | 'dropped' | 'failed'

export async function sendSignup(
  endpoint: string,
  email: string,
  meta: { website: string; elapsedMs: number; lang: string },
  fetcher: typeof fetch = fetch,
): Promise<SignupResult> {
  if (meta.website || meta.elapsedMs < signupMinMs) return 'dropped'
  try {
    const res = await fetcher(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ email: email.trim(), website: meta.website, elapsed: Math.round(meta.elapsedMs), lang: meta.lang }),
    })
    if (!res.ok) return 'failed'
    const data: unknown = await res.json().catch(() => null)
    return typeof data === 'object' && data !== null && (data as { ok?: unknown }).ok === true ? 'sent' : 'failed'
  } catch {
    return 'failed'
  }
}
