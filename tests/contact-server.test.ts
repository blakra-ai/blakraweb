import { describe, expect, it, vi } from 'vitest'
// @ts-expect-error plain .mjs without types
import { check, limiter, toCrm } from '../server/contact/server.mjs'

const ok = { org: 'Acme', email: 'a@b.co', msg: 'Hello there, we need an app.', intent: 'partner', lang: 'de', website: '', elapsed: 5000 }

describe('contact server', () => {
  it('accepts a valid message and cleans it', () => {
    expect(check({ ...ok, org: ' Acme\r\nBcc: x ' }).message).toEqual({ intent: 'partner', lang: 'de', org: 'Acme Bcc: x', email: 'a@b.co', msg: ok.msg, source: '' })
  })
  it('drops bots silently', () => {
    expect(check({ ...ok, website: 'x' })).toEqual({ drop: true })
    expect(check({ ...ok, elapsed: 100 })).toEqual({ drop: true })
  })
  it('rejects bad fields', () => {
    expect(check({ ...ok, org: '' }).error).toBe('org')
    expect(check({ ...ok, email: 'a b@c.d' }).error).toBe('email')
    expect(check({ ...ok, msg: 'short' }).error).toBe('msg')
    expect(check(null).error).toBe('error')
  })
  it('limits each IP per hour', () => {
    const allow = limiter(2, 1000)
    expect([allow('1', 0), allow('1', 1), allow('1', 2), allow('2', 2), allow('1', 1500)]).toEqual([true, true, false, true, true])
  })
})

describe('toCrm (HubSpot)', () => {
  const m = { time: '2026-12-25T08:00:00.000Z', intent: 'commission', lang: 'en', org: 'Acme', email: 'a@acme.com', msg: 'We need an inventory system.' }

  it('does nothing until the portal and form are set', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    expect(await toCrm(m, {})).toBe(false)
    expect(await toCrm(m, { HUBSPOT_PORTAL_ID: 'abc', HUBSPOT_FORM_GUID: 'x' })).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('submits email, company and message to the HubSpot form', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const ok = await toCrm(m, { HUBSPOT_PORTAL_ID: '123456', HUBSPOT_FORM_GUID: '0f9e8d7c-6b5a-4321-9876-0123456789ab' })
    expect(ok).toBe(true)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.hsforms.com/submissions/v3/integration/submit/123456/0f9e8d7c-6b5a-4321-9876-0123456789ab')
    const body = JSON.parse(String(init.body))
    expect(body.fields.map((f: { name: string }) => f.name)).toEqual(['email', 'company', 'message'])
    expect(body.fields[0].value).toBe('a@acme.com')
    vi.unstubAllGlobals()
  })
})
