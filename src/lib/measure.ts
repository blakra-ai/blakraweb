import { cfBeaconToken, clarityId } from './flags'

/**
 * Analytics (Cloudflare Web Analytics) and heatmaps (Microsoft Clarity), both free, both only when
 * their id is set at build time (src/lib/flags.ts). They start after the page has loaded and gone
 * idle, so they never compete with the first paint or the 3D world.
 *
 * Clarity is told at once that no consent was given for storage (Consent API v2), so it runs in its
 * cookie-free mode: no cookies, every visit counted as new, typed text masked by Clarity's default.
 * The CSP in deploy/ allows exactly these hosts.
 */
type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

function addScript(src: string, attrs: Record<string, string> = {}) {
  const el = document.createElement('script')
  el.src = src
  el.async = true
  el.defer = true
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  document.head.appendChild(el)
}

function startClarity(id: string) {
  const w = window as unknown as { clarity?: ClarityFn }
  if (!w.clarity) {
    const q: ClarityFn = (...args: unknown[]) => void (q.q ??= []).push(args)
    w.clarity = q
  }
  w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
  addScript(`https://www.clarity.ms/tag/${id}`)
}

export function startMeasuring() {
  if (!cfBeaconToken && !clarityId) return
  const go = () => {
    if (cfBeaconToken) addScript('https://static.cloudflareinsights.com/beacon.min.js', { 'data-cf-beacon': JSON.stringify({ token: cfBeaconToken }) })
    if (clarityId) startClarity(clarityId)
  }
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 1500))
  if (document.readyState === 'complete') idle()
  else addEventListener('load', idle, { once: true })
}
