/**
 * Demo builds only: writes every visitor email as a page under dist/emails/<lang>/, with a bar on top
 * that shows the subject, sender and when it is sent. The links inside point at the other previews
 * (confirm -> the brief, unsubscribe -> the unsubscribed page) and at the demo's own home page.
 *
 *   node scripts/email-previews.mjs [distDir]
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { build, LANGS, page } from '../server/contact/emails.mjs'

const dist = process.argv[2] || 'dist'
const prefix = { en: '', de: 'de/', fr: 'fr/', es: 'es/' }
const when = {
  en: { autoReply: 'Right after the contact form is sent', confirm: 'Right after signing up for the brief', guide: 'Right after the visitor confirms', followUp1: '3 days after confirming', followUp2: '7 days after confirming', from: 'From', to: 'To', subject: 'Subject', sent: 'Sent', note: 'Preview of an email the site sends. Nothing is sent from this demo.', back: 'All emails' },
  de: { autoReply: 'Direkt nach dem Absenden des Kontaktformulars', confirm: 'Direkt nach der Anmeldung zum Briefing', guide: 'Direkt nach der Bestätigung', followUp1: '3 Tage nach der Bestätigung', followUp2: '7 Tage nach der Bestätigung', from: 'Von', to: 'An', subject: 'Betreff', sent: 'Versand', note: 'Vorschau einer E-Mail, die die Website sendet. Aus dieser Demo wird nichts gesendet.', back: 'Alle E-Mails' },
  fr: { autoReply: 'Juste après l’envoi du formulaire', confirm: 'Juste après l’inscription au cahier', guide: 'Juste après la confirmation', followUp1: '3 jours après la confirmation', followUp2: '7 jours après la confirmation', from: 'De', to: 'À', subject: 'Objet', sent: 'Envoi', note: 'Aperçu d’un e-mail envoyé par le site. Rien n’est envoyé depuis cette démo.', back: 'Tous les e-mails' },
  es: { autoReply: 'Justo después de enviar el formulario', confirm: 'Justo después de pedir el brief', guide: 'Justo después de confirmar', followUp1: '3 días después de confirmar', followUp2: '7 días después de confirmar', from: 'De', to: 'Para', subject: 'Asunto', sent: 'Envío', note: 'Vista previa de un correo que envía el sitio. Desde esta demo no se envía nada.', back: 'Todos los correos' },
}
const files = { autoReply: 'auto-reply', confirm: 'confirm', guide: 'guide', followUp1: 'follow-up-1', followUp2: 'follow-up-2' }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

for (const lang of LANGS) {
  const w = when[lang]
  const dir = join(dist, 'emails', lang)
  await mkdir(dir, { recursive: true })
  const home = `../../${prefix[lang]}index.html`
  const links = { site: `${home}#contact`, home, confirm: 'guide.html', unsubscribe: 'unsubscribed.html' }
  const rows = []
  for (const [kind, file] of Object.entries(files)) {
    const m = build(kind, lang, links)
    rows.push(`<li><a href="${file}.html">${esc(m.subject)}</a><br><small>${esc(w[kind])}</small></li>`)
    const bar = `<div style="background:#0b0a09;color:#f4f1ea;font:13px/1.6 Arial,sans-serif;padding:14px 20px;border-bottom:3px solid #b8892d">
<div style="max-width:560px;margin:0 auto"><div style="color:#b8892d">${esc(w.note)} <a href="index.html" style="color:#f4f1ea">${esc(w.back)}</a></div>
<div><b>${esc(w.from)}:</b> BLAKRA &lt;hello@blakra.us&gt; · <b>${esc(w.to)}:</b> visitor@example.com</div>
<div><b>${esc(w.subject)}:</b> ${esc(m.subject)}</div><div><b>${esc(w.sent)}:</b> ${esc(w[kind])}</div></div></div>`
    await writeFile(join(dir, `${file}.html`), m.html.replace(/<body([^>]*)>/, `<body$1>${bar}`))
  }
  await writeFile(join(dir, 'unsubscribed.html'), page('unsubscribed', lang, home))
  await writeFile(
    join(dir, 'index.html'),
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>BLAKRA emails</title></head>
<body style="margin:0;background:#0b0a09;color:#f4f1ea;font:16px/1.6 Georgia,serif"><main style="max-width:560px;margin:0 auto;padding:40px 20px">
<p style="color:#b8892d;font:600 14px Arial,sans-serif;letter-spacing:.32em">BLAKRA</p><p>${esc(w.note)}</p><ol style="padding-left:20px">${rows.join('')}</ol>
<p>${LANGS.map((l) => `<a href="../${l}/index.html" style="color:#b8892d">${l.toUpperCase()}</a>`).join(' · ')}</p></main></body></html>`,
  )
}
console.log(`email previews: ${dist}/emails/{${LANGS.join(',')}}/`)
