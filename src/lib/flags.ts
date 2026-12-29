/**
 * Build-time switches, all off unless set (see src/vite-env.d.ts). Nothing third-party loads and no
 * placeholder ships while they are unset, so a plain `npm run build` is the site as it is today.
 */
const env = import.meta.env

/** Cloudflare Web Analytics site token: a 32-character hex string. */
export const cfBeaconToken: string = /^[a-f0-9]{32}$/i.test(env.VITE_CF_BEACON_TOKEN ?? '') ? env.VITE_CF_BEACON_TOKEN! : ''
/** Microsoft Clarity project id: a short lowercase id such as "abc123xyz0". */
export const clarityId: string = /^[a-z0-9]{6,20}$/.test(env.VITE_CLARITY_ID ?? '') ? env.VITE_CLARITY_ID! : ''
/** The site is measured when either tool is on: the privacy page then says so. */
export const measured = Boolean(cfBeaconToken || clarityId)
/** Enquiries are copied to HubSpot by the contact endpoint: the privacy page names it. */
export const crmHubspot = env.VITE_CRM === 'hubspot'
/** A demo build: marked placeholders for client quotes and team photos. Never set for blakra.us. */
export const demoPlaceholders = env.VITE_DEMO_PLACEHOLDERS === '1'
/** Where the free project brief signup posts; empty = the signup is hidden (a demo build shows it, sending nothing). */
export const subscribeEndpoint: string = env.VITE_SUBSCRIBE_ENDPOINT ?? ''
/** The funnel is on: the brief signup shows and the privacy page describes its emails. */
export const funnel = Boolean(subscribeEndpoint) || demoPlaceholders
