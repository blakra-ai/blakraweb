import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
// @ts-expect-error plain .mjs without types
import { build, FOLLOW_UPS, LANGS } from '../server/contact/emails.mjs'
// @ts-expect-error plain .mjs without types
import { check, checkSignup, links, sendVisitor, sign, start, subscribers, verify } from '../server/contact/server.mjs'
import { sendSignup, validateSignup } from '../src/lib/subscribe'

const kinds = ['autoReply', 'confirm', 'guide', 'followUp1', 'followUp2']
const env = { FUNNEL_SECRET: 's3cret', SITE_URL: 'https://blakra.us' }

afterEach(() => vi.unstubAllGlobals())

describe('visitor emails', () => {
  it('builds every email in every language, with the links it needs', () => {
    const l = links(env, 'a@b.co', 'de')
    for (const lang of LANGS)
      for (const kind of kinds) {
        const m = build(kind, lang, l)
        expect(m.subject).toMatch(/BLAKRA/)
        expect(m.html).toContain(`lang="${lang}"`)
        if (kind === 'confirm') expect(m.text).toContain(l.confirm)
        else expect(m.text).toContain(l.site)
        // Marketing emails carry an unsubscribe link; the auto-reply and confirmation do not need one.
        expect(m.text.includes(l.unsubscribe)).toBe(kind === 'guide' || kind.startsWith('followUp'))
      }
  })
  it('the brief has seven questions', () => {
    expect(build('guide', 'en', links(env, 'a@b.co', 'en')).html.match(/<li /g)).toHaveLength(7)
  })
  it('schedules the follow-ups within Resend’s 30 days', () => {
    expect(FOLLOW_UPS.every((f: { days: number }) => f.days > 0 && f.days <= 30)).toBe(true)
  })
})

describe('signed links', () => {
  it('verifies its own tokens only, for the same action and address', () => {
    const t = sign('k', 'confirm', 'A@B.co')
    expect(verify('k', 'confirm', 'a@b.co', t)).toBe(true)
    expect(verify('k', 'unsubscribe', 'a@b.co', t)).toBe(false)
    expect(verify('k', 'confirm', 'x@b.co', t)).toBe(false)
    expect(verify('other', 'confirm', 'a@b.co', t)).toBe(false)
    expect(verify('', 'confirm', 'a@b.co', t)).toBe(false)
  })
  it('uses the language prefix for the site link', () => {
    expect(links(env, 'a@b.co', 'fr').site).toBe('https://blakra.us/fr/#contact')
    expect(links(env, 'a@b.co', 'en').site).toBe('https://blakra.us/#contact')
  })
})

describe('signup and source checks', () => {
  it('accepts an email, drops bots, rejects bad addresses', () => {
    expect(checkSignup({ email: ' a@b.co ', lang: 'es', elapsed: 3000 })).toEqual({ signup: { email: 'a@b.co', lang: 'es' } })
    expect(checkSignup({ email: 'a@b.co', website: 'x', elapsed: 3000 })).toEqual({ drop: true })
    expect(checkSignup({ email: 'a@b.co', elapsed: 10 })).toEqual({ drop: true })
    expect(checkSignup({ email: 'nope', elapsed: 3000 }).error).toBe('email')
  })
  it('keeps a known source and drops anything else', () => {
    const ok = { org: 'Acme', email: 'a@b.co', msg: 'Hello there, we need an app.', elapsed: 5000 }
    expect(check({ ...ok, source: 'instagram' }).message.source).toBe('instagram')
    expect(check({ ...ok, source: '<script>' }).message.source).toBe('')
  })
  it('client: validates and posts the signup', async () => {
    expect(validateSignup('')).toBe('email')
    expect(validateSignup('a@b')).toBe('emailFormat')
    expect(validateSignup('a@b.co')).toBeNull()
    const fetcher = vi.fn(async () => new Response('{"ok":true}'))
    expect(await sendSignup('/api/subscribe', 'a@b.co', { website: '', elapsedMs: 4000, lang: 'en' }, fetcher)).toBe('sent')
    expect(await sendSignup('/api/subscribe', 'a@b.co', { website: '', elapsedMs: 10, lang: 'en' }, fetcher)).toBe('dropped')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
})

describe('sending through Resend', () => {
  it('schedules a follow-up with List-Unsubscribe headers and nothing the visitor typed', async () => {
    const fetchMock = vi.fn(async () => new Response('{"id":"em_1"}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const at = new Date('2027-01-05T10:00:00Z')
    expect(await sendVisitor({ ...env, RESEND_API_KEY: 'k' }, 'followUp1', 'a@b.co', 'en', at)).toBe('em_1')
    const body = JSON.parse(String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body))
    expect(body.to).toEqual(['a@b.co'])
    expect(body.scheduled_at).toBe(at.toISOString())
    expect(body.headers['List-Unsubscribe']).toContain('/api/unsubscribe?e=a%40b.co')
    expect(body.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click')
  })
  it('sends nothing without a key', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    expect(await sendVisitor(env, 'autoReply', 'a@b.co', 'en')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('reads the latest state per address, gathering scheduled ids', () => {
    const log = [
      { email: 'A@b.co', state: 'pending' },
      { email: 'a@b.co', state: 'confirmed', ids: ['1', '2'] },
      'not json',
    ].map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join('\n')
    expect(subscribers(log).get('a@b.co')).toMatchObject({ state: 'confirmed', ids: ['1', '2'] })
  })
})

describe('the server routes', () => {
  it('subscribe, confirm and unsubscribe end to end (mail off)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'funnel-'))
    const port = 18000 + Math.floor(Math.random() * 1000)
    const server = start({ ...env, CONTACT_DATA: dir, PORT: String(port) })
    await new Promise((r) => server.once('listening', r))
    const base = `http://127.0.0.1:${port}`
    try {
      const sub = await fetch(`${base}/api/subscribe`, { method: 'POST', body: JSON.stringify({ email: 'a@b.co', lang: 'de', elapsed: 3000 }) })
      expect(await sub.json()).toEqual({ ok: true })
      const l = links({ ...env, SITE_URL: base }, 'a@b.co', 'de')
      const bad = await fetch(l.confirm.replace(/t=[^&]+/, 't=wrong'))
      expect(bad.status).toBe(400)
      const ok = await fetch(l.confirm)
      expect(ok.status).toBe(200)
      expect(await ok.text()).toContain('Bestätigt')
      const un = await fetch(l.unsubscribe, { method: 'POST' })
      expect(un.status).toBe(200)
      const states = (await readFile(join(dir, 'subscribers.jsonl'), 'utf8')).trim().split('\n').map((x) => JSON.parse(x).state)
      expect(states).toEqual(['pending', 'confirmed', 'unsubscribed'])
      expect((await fetch(`${base}/api/subscribe`)).status).toBe(405)
    } finally {
      server.close()
    }
  })
})
