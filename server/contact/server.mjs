/*
 * The site's small backend on the droplet (nginx proxies /api/ to 127.0.0.1:8787). No dependencies; Node 20+.
 *
 *   POST /api/contact      the contact form; the visitor gets an automatic reply (emails.mjs autoReply)
 *   POST /api/subscribe    the free project brief: sends a confirmation email (double opt-in)
 *   GET  /api/confirm      the link in that email: sends the brief and schedules the follow-ups
 *   GET|POST /api/unsubscribe   cancels the scheduled follow-ups (POST = one-click List-Unsubscribe)
 *
 * Follow-ups are scheduled at Resend itself (scheduled_at, up to 30 days ahead), so no cron or queue
 * runs here; unsubscribing cancels them by id. Links are signed with FUNNEL_SECRET (HMAC-SHA256).
 *
 * Every accepted message is first appended to messages.jsonl (so nothing is lost even when mail fails),
 * then mailed to CONTACT_TO through Resend's HTTP API with Reply-To set to the sender.
 * Same rules as the form (src/lib/contact.ts): honeypot + minimum time (bots get ok and nothing is kept),
 * field limits, one plain email address. A per-IP limit stops floods.
 *
 * Settings, from /etc/blakra-contact.env (systemd EnvironmentFile):
 *   RESEND_API_KEY   the Resend key (without it, messages are only stored)
 *   CONTACT_TO       where messages go (default hello@blakra.us)
 *   CONTACT_FROM     the sender (default "BLAKRA website <onboarding@resend.dev>" until blakra.us is verified in Resend)
 *   CONTACT_DATA     folder for messages.jsonl (default /var/lib/blakra-contact)
 *   HUBSPOT_PORTAL_ID, HUBSPOT_FORM_GUID
 *                    optional, the free HubSpot CRM: each stored message is also sent to this HubSpot form
 *                    (Forms API v3, no key needed), which creates or updates the contact. The form needs
 *                    the fields email, company and message. Build the site with VITE_CRM=hubspot so the
 *                    privacy page names HubSpot.
 *   FUNNEL_SECRET    a long random string; signs confirm and unsubscribe links. Without it /api/subscribe is off.
 *   SITE_URL         default https://blakra.us (links in emails)
 *   PORT             default 8787
 */
import { createServer } from 'node:http'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { appendFile, mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { build, FOLLOW_UPS, page, pickLang } from './emails.mjs'

export const LIMITS = { org: 120, email: 254, msgMin: 10, msg: 2000, minMs: 3000, body: 16384 }
const INTENTS = ['commission', 'partner', 'invest']
/** "How did you hear about us?" (same list as src/lib/contact.ts). Optional. */
export const SOURCES = ['search', 'instagram', 'x', 'facebook', 'linkedin', 'referral', 'event', 'other']
// Invisible and control characters never count as part of an address (same set as src/lib/contact.ts).
const hex = (n) => String.fromCharCode(92) + 'u' + n.toString(16).padStart(4, '0')
const BAD = [[0x80, 0x9f], [0x200b, 0x200f], [0x2028, 0x202e], [0x2060, 0x2069], [0xfeff, 0xfeff]].map(([x, y]) => hex(x) + '-' + hex(y)).join('')
const PART = '[^' + String.raw`\s@<>()[\]\\,;:"` + BAD + ']'
const TLD = '[^' + String.raw`\s@<>()[\]\\,;:".` + BAD + ']'
const EMAIL = new RegExp('^' + PART + '+@' + PART + '+' + String.raw`\.` + TLD + '{2,}$')

/** Checks a parsed body. Returns { drop: true } for bots, { error } for bad input, or the clean message. */
export function check(data) {
  if (!data || typeof data !== 'object') return { error: 'error' }
  if (data.website || Number(data.elapsed || 0) < LIMITS.minMs) return { drop: true }
  const str = (v) => (typeof v === 'string' ? v.trim() : '')
  const org = str(data.org)
  const email = str(data.email)
  const msg = str(data.msg)
  if (!org || org.length > LIMITS.org) return { error: 'org' }
  if (!email || email.length > LIMITS.email || !EMAIL.test(email)) return { error: 'email' }
  if (msg.length < LIMITS.msgMin || msg.length > LIMITS.msg) return { error: 'msg' }
  const intent = INTENTS.includes(data.intent) ? data.intent : 'commission'
  const lang = str(data.lang).slice(0, 5).replace(/[^a-zA-Z-]/g, '') || 'en'
  const source = SOURCES.includes(data.source) ? data.source : ''
  // No line breaks in header-bound fields.
  return { message: { intent, lang, org: org.replace(/[\r\n]+/g, ' '), email, msg, source } }
}

/** Checks a signup for the free brief: { drop } for bots, { error }, or { signup: { email, lang } }. */
export function checkSignup(data) {
  if (!data || typeof data !== 'object') return { error: 'error' }
  if (data.website || Number(data.elapsed || 0) < 1500) return { drop: true }
  const email = typeof data.email === 'string' ? data.email.trim() : ''
  if (!email || email.length > LIMITS.email || !EMAIL.test(email)) return { error: 'email' }
  return { signup: { email, lang: pickLang(data.lang) } }
}

/** Signed links: sign(action, email) is a short base64url HMAC; verify checks it in constant time. */
export function sign(secret, action, email) {
  return createHmac('sha256', secret).update(`${action}\n${email.toLowerCase()}`).digest('base64url').slice(0, 32)
}
export function verify(secret, action, email, token) {
  if (!secret || !email || typeof token !== 'string') return false
  const a = Buffer.from(sign(secret, action, email))
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

const PREFIX = { en: '', de: '/de', fr: '/fr', es: '/es' }
/** The absolute links an email needs, for one address and language. */
export function links(env, email, lang) {
  const site = (env.SITE_URL || 'https://blakra.us').replace(/\/$/, '')
  const l = pickLang(lang)
  const e = encodeURIComponent(email)
  return {
    site: `${site}${PREFIX[l]}/#contact`,
    home: `${site}${PREFIX[l]}/`,
    confirm: `${site}/api/confirm?e=${e}&l=${l}&t=${sign(env.FUNNEL_SECRET, 'confirm', email)}`,
    unsubscribe: `${site}/api/unsubscribe?e=${e}&l=${l}&t=${sign(env.FUNNEL_SECRET, 'unsubscribe', email)}`,
  }
}

/** One call to Resend's API. Returns the parsed JSON on success, or null. */
async function resend(env, path, body) {
  if (!env.RESEND_API_KEY) return null
  const res = await fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) {
    console.error(`resend ${path} ${res.status}: ${(await res.text()).slice(0, 300)}`)
    return null
  }
  return res.json().catch(() => ({}))
}

/** Sends (or schedules, with at = Date) one visitor email. Returns the Resend id or null. */
export async function sendVisitor(env, kind, to, lang, at) {
  const l = links(env, to, lang)
  const m = build(kind, lang, l)
  const marketing = kind === 'guide' || kind.startsWith('followUp')
  const r = await resend(env, '/emails', {
    from: env.CONTACT_FROM || 'BLAKRA website <onboarding@resend.dev>',
    to: [to],
    reply_to: env.CONTACT_TO || 'hello@blakra.us',
    subject: m.subject,
    text: m.text,
    html: m.html,
    ...(marketing ? { headers: { 'List-Unsubscribe': `<${l.unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
    ...(at ? { scheduled_at: at.toISOString() } : {}),
  })
  return r?.id ?? null
}

/** The latest state of each subscriber, from the append-only log. */
export function subscribers(lines) {
  const out = new Map()
  for (const line of lines.split('\n')) {
    if (!line.trim()) continue
    try {
      const ev = JSON.parse(line)
      const key = String(ev.email).toLowerCase()
      const prev = out.get(key) ?? { ids: [] }
      out.set(key, { ...prev, ...ev, ids: [...prev.ids, ...(ev.ids ?? [])] })
    } catch {}
  }
  return out
}

/** A sliding one-hour window per IP. */
export function limiter(max = 5, windowMs = 3600_000) {
  const hits = new Map()
  return (ip, now = Date.now()) => {
    const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs)
    if (list.length >= max) {
      hits.set(ip, list)
      return false
    }
    list.push(now)
    hits.set(ip, list)
    if (hits.size > 10_000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k)
    return true
  }
}

async function mail(m, env) {
  if (!env.RESEND_API_KEY) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM || 'BLAKRA website <onboarding@resend.dev>',
      to: [env.CONTACT_TO || 'hello@blakra.us'],
      reply_to: m.email,
      subject: `[blakra.us] ${m.intent} enquiry — ${m.org}`,
      text: `From: ${m.org}\nEmail: ${m.email}\nIntent: ${m.intent}\nHeard about us: ${m.source || 'not said'}\nLanguage: ${m.lang}\nTime: ${m.time}\n\n${m.msg}\n`,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) console.error(`resend ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return res.ok
}

/** Copies a stored message into HubSpot (the free CRM), when its form is configured. */
export async function toCrm(m, env) {
  const portal = String(env.HUBSPOT_PORTAL_ID || '')
  const form = String(env.HUBSPOT_FORM_GUID || '')
  if (!/^\d+$/.test(portal) || !/^[0-9a-f-]{36}$/i.test(form)) return false
  const res = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${portal}/${form}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      submittedAt: String(Date.parse(m.time) || Date.now()),
      fields: [
        { objectTypeId: '0-1', name: 'email', value: m.email },
        { objectTypeId: '0-1', name: 'company', value: m.org },
        { objectTypeId: '0-1', name: 'message', value: `[${m.intent} · ${m.lang}${m.source ? ` · via ${m.source}` : ''}] ${m.msg}` },
      ],
      context: { pageName: `blakra.us contact (${m.intent})` },
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) console.error(`hubspot ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return res.ok
}

export function start(env = process.env) {
  const dir = env.CONTACT_DATA || '/var/lib/blakra-contact'
  const allowContact = limiter()
  const allowSignup = limiter()
  const log = async (file, entry) => {
    await mkdir(dir, { recursive: true })
    await appendFile(join(dir, file), JSON.stringify(entry) + '\n', { mode: 0o600 })
  }
  const readSubs = async () => subscribers(await readFile(join(dir, 'subscribers.jsonl'), 'utf8').catch(() => ''))
  const json = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }
  const html = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' })
    res.end(body)
  }
  const ipOf = (req) => String(req.headers['x-real-ip'] || req.socket.remoteAddress || '')
  const body = (req) =>
    new Promise((resolve) => {
      let size = 0
      const chunks = []
      req.on('data', (c) => {
        size += c.length
        if (size > LIMITS.body) req.destroy()
        else chunks.push(c)
      })
      req.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
        } catch {
          resolve(null)
        }
      })
      req.on('error', () => resolve(null))
    })

  /** POST /api/contact: store, mail the team, reply to the visitor, copy to the CRM. */
  async function contact(req, res) {
    const r = check(await body(req))
    if (r.drop) return json(res, 200, { ok: true })
    if (r.error) return json(res, 400, { ok: false, error: r.error })
    const ip = ipOf(req)
    if (!allowContact(ip)) return json(res, 429, { ok: false, error: 'rate' })
    const m = { time: new Date().toISOString(), ...r.message }
    try {
      await log('messages.jsonl', { ...m, ip })
    } catch (e) {
      console.error('store failed', e)
      return json(res, 500, { ok: false, error: 'error' })
    }
    // Stored: the message is safe, so the visitor sees success even if mail is down.
    mail(m, env).catch((e) => console.error('mail failed', e))
    sendVisitor(env, 'autoReply', m.email, m.lang).catch((e) => console.error('auto-reply failed', e))
    toCrm(m, env).catch((e) => console.error('crm failed', e))
    json(res, 200, { ok: true })
  }

  /** POST /api/subscribe: double opt-in, so only the confirmation email goes to an unconfirmed address. */
  async function subscribe(req, res) {
    if (!env.FUNNEL_SECRET) return json(res, 503, { ok: false, error: 'error' })
    const r = checkSignup(await body(req))
    if (r.drop) return json(res, 200, { ok: true })
    if (r.error) return json(res, 400, { ok: false, error: r.error })
    const ip = ipOf(req)
    if (!allowSignup(ip)) return json(res, 429, { ok: false, error: 'rate' })
    const { email, lang } = r.signup
    const known = (await readSubs()).get(email.toLowerCase())
    try {
      await log('subscribers.jsonl', { time: new Date().toISOString(), email, lang, state: known?.state === 'confirmed' ? 'confirmed' : 'pending', ip })
    } catch (e) {
      console.error('store failed', e)
      return json(res, 500, { ok: false, error: 'error' })
    }
    // Already confirmed: send the brief again, without a second series.
    const kind = known?.state === 'confirmed' ? 'guide' : 'confirm'
    sendVisitor(env, kind, email, lang).catch((e) => console.error('subscribe mail failed', e))
    json(res, 200, { ok: true })
  }

  /** GET /api/confirm: the brief now, the follow-ups scheduled at Resend. */
  async function confirm(url, res) {
    const email = url.searchParams.get('e') ?? ''
    const lang = pickLang(url.searchParams.get('l'))
    const site = links(env, email, lang).home
    if (!verify(env.FUNNEL_SECRET, 'confirm', email, url.searchParams.get('t'))) return html(res, 400, page('invalid', lang, site))
    const known = (await readSubs()).get(email.toLowerCase())
    if (known?.state !== 'confirmed') {
      const now = Date.now()
      const ids = []
      const guide = await sendVisitor(env, 'guide', email, lang).catch(() => null)
      for (const f of FOLLOW_UPS) {
        const id = await sendVisitor(env, f.kind, email, lang, new Date(now + f.days * 86400_000)).catch(() => null)
        if (id) ids.push(id)
      }
      await log('subscribers.jsonl', { time: new Date().toISOString(), email, lang, state: 'confirmed', guide, ids }).catch((e) => console.error('store failed', e))
      toCrm({ time: new Date().toISOString(), intent: 'guide', lang, org: email.split('@')[1] ?? '', email, msg: 'Asked for the free project brief (confirmed).' }, env).catch(() => {})
    }
    html(res, 200, page('confirmed', lang, site))
  }

  /** GET (link) or POST (one-click) /api/unsubscribe: cancel every scheduled follow-up. */
  async function unsubscribe(url, res) {
    const email = url.searchParams.get('e') ?? ''
    const lang = pickLang(url.searchParams.get('l'))
    const site = links(env, email, lang).home
    if (!verify(env.FUNNEL_SECRET, 'unsubscribe', email, url.searchParams.get('t'))) return html(res, 400, page('invalid', lang, site))
    const known = (await readSubs()).get(email.toLowerCase())
    if (known && known.state !== 'unsubscribed') {
      for (const id of known.ids) await resend(env, `/emails/${encodeURIComponent(id)}/cancel`).catch(() => null)
      await log('subscribers.jsonl', { time: new Date().toISOString(), email, lang, state: 'unsubscribed' }).catch((e) => console.error('store failed', e))
    }
    html(res, 200, page('unsubscribed', lang, site))
  }

  const server = createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://localhost')
    const route = `${req.method} ${url.pathname}`
    if (route === 'POST /api/contact') return void contact(req, res)
    if (route === 'POST /api/subscribe') return void subscribe(req, res)
    if (route === 'GET /api/confirm') return void confirm(url, res)
    if (route === 'GET /api/unsubscribe' || route === 'POST /api/unsubscribe') return void unsubscribe(url, res)
    if (['/api/contact', '/api/subscribe', '/api/confirm', '/api/unsubscribe'].includes(url.pathname)) return json(res, 405, { ok: false })
    json(res, 404, { ok: false })
  })
  const port = Number(env.PORT || 8787)
  server.listen(port, '127.0.0.1', () => console.log(`contact on 127.0.0.1:${port}`))
  return server
}

if (import.meta.url === `file://${process.argv[1]}`) start()
