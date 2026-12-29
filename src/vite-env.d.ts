/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Google Apps Script web app URL that receives the contact form (see server/contact.gs). */
  readonly VITE_CONTACT_ENDPOINT?: string
  /** Search Console and Bing Webmaster ownership tokens (FACTS.md, "Search and AI"); unset = no tag. */
  readonly VITE_GOOGLE_SITE_VERIFICATION?: string
  readonly VITE_BING_SITE_VERIFICATION?: string
  /** Cloudflare Web Analytics site token (free, no cookies); unset = no analytics. See src/lib/measure.ts. */
  readonly VITE_CF_BEACON_TOKEN?: string
  /** Microsoft Clarity project id (free heatmaps, run cookie-free); unset = no heatmaps. */
  readonly VITE_CLARITY_ID?: string
  /** 'hubspot' while the contact endpoint copies enquiries to HubSpot (server/contact): the privacy page names it. */
  readonly VITE_CRM?: string
  /** '/api/subscribe' once the server has FUNNEL_SECRET: shows the free project brief signup; unset = hidden. */
  readonly VITE_SUBSCRIBE_ENDPOINT?: string
  /** '1' only for a demo build: shows marked placeholders where real client quotes and team photos will go. */
  readonly VITE_DEMO_PLACEHOLDERS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
