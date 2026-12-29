/*
 * Every email the site sends to a visitor, in the four site languages, as pure data + one renderer.
 * Used by server.mjs (to send) and scripts/email-previews.mjs (to show them in a demo build).
 *
 * Nothing a visitor typed is ever put into these emails: the address they enter could be someone
 * else's, so the text must be harmless to a stranger (no quoted message, no company name).
 * Facts used here come from src/content/FACTS.md: reply within 24 hours, free first conversation,
 * NDA before details, fixed price.
 */

export const LANGS = ['en', 'de', 'fr', 'es']
export const pickLang = (lang) => (LANGS.includes(String(lang).slice(0, 2)) ? String(lang).slice(0, 2) : 'en')

/** The project brief (the free guide): seven questions, per language. */
const brief = {
  en: {
    title: 'Your project brief: 7 questions to answer before you commission software',
    intro: 'Answer these in a few lines each. They are the same questions we ask in the first conversation, so you will save time and get a sharper first read.',
    items: [
      ['What happens today, step by step?', 'Describe the process as it runs now, including the workarounds.'],
      ['What does it cost you?', 'Hours a week, errors, delays or missed sales. A rough number is enough.'],
      ['Who will use it, and on what?', 'Roles, how many people, phones or desktops, which languages.'],
      ['What must it connect to?', 'Your ERP, shop, accounting, email, spreadsheets or other tools.'],
      ['What does “done” look like?', 'One result you could measure on the day it goes live.'],
      ['Which data is sensitive?', 'Personal, payment or health data changes how a system must be built.'],
      ['When must it be ready, and why?', 'A fixed date (a launch, a season, a law) or a wish? Both are fine; say which.'],
    ],
    outro: 'When you are ready, send us your answers. The first conversation is free, and an NDA comes before any details.',
  },
  de: {
    title: 'Ihr Projekt-Briefing: 7 Fragen, bevor Sie Software in Auftrag geben',
    intro: 'Beantworten Sie jede in wenigen Zeilen. Es sind dieselben Fragen, die wir im ersten Gespräch stellen: Sie sparen Zeit und bekommen eine genauere erste Einschätzung.',
    items: [
      ['Was passiert heute, Schritt für Schritt?', 'Beschreiben Sie den Ablauf, wie er jetzt läuft, samt Umwegen.'],
      ['Was kostet er Sie?', 'Stunden pro Woche, Fehler, Verzögerungen oder entgangene Umsätze. Eine grobe Zahl genügt.'],
      ['Wer wird es nutzen, und womit?', 'Rollen, wie viele Personen, Smartphone oder Desktop, welche Sprachen.'],
      ['Woran muss es angebunden sein?', 'Ihr ERP, Shop, Buchhaltung, E-Mail, Tabellen oder andere Werkzeuge.'],
      ['Woran erkennen Sie „fertig“?', 'Ein Ergebnis, das Sie am Tag des Starts messen können.'],
      ['Welche Daten sind sensibel?', 'Personen-, Zahlungs- oder Gesundheitsdaten verändern, wie ein System gebaut werden muss.'],
      ['Bis wann, und warum?', 'Ein fester Termin (Launch, Saison, Gesetz) oder ein Wunsch? Beides ist in Ordnung; sagen Sie, welches.'],
    ],
    outro: 'Wenn Sie so weit sind, schicken Sie uns Ihre Antworten. Das erste Gespräch ist kostenlos, und vor allen Details steht eine NDA.',
  },
  fr: {
    title: 'Votre cahier de projet : 7 questions avant de commander un logiciel',
    intro: 'Répondez à chacune en quelques lignes. Ce sont les questions que nous posons lors du premier échange : vous gagnez du temps et obtenez une première analyse plus précise.',
    items: [
      ['Que se passe-t-il aujourd’hui, étape par étape ?', 'Décrivez le processus tel qu’il fonctionne, contournements compris.'],
      ['Combien vous coûte-t-il ?', 'Heures par semaine, erreurs, retards ou ventes manquées. Un ordre de grandeur suffit.'],
      ['Qui l’utilisera, et sur quoi ?', 'Rôles, nombre de personnes, mobile ou ordinateur, quelles langues.'],
      ['À quoi doit-il se connecter ?', 'Votre ERP, boutique, comptabilité, e-mail, tableurs ou autres outils.'],
      ['À quoi ressemble « terminé » ?', 'Un résultat mesurable le jour de la mise en service.'],
      ['Quelles données sont sensibles ?', 'Des données personnelles, de paiement ou de santé changent la façon de construire un système.'],
      ['Pour quand, et pourquoi ?', 'Une date fixe (lancement, saison, loi) ou un souhait ? Les deux conviennent ; précisez lequel.'],
    ],
    outro: 'Quand vous êtes prêt, envoyez-nous vos réponses. Le premier échange est gratuit, et un NDA précède tout détail.',
  },
  es: {
    title: 'Su brief de proyecto: 7 preguntas antes de encargar software',
    intro: 'Responda cada una en pocas líneas. Son las mismas preguntas que hacemos en la primera conversación: ahorrará tiempo y obtendrá una primera lectura más precisa.',
    items: [
      ['¿Qué ocurre hoy, paso a paso?', 'Describa el proceso tal como funciona ahora, con sus atajos.'],
      ['¿Cuánto le cuesta?', 'Horas a la semana, errores, retrasos o ventas perdidas. Basta una cifra aproximada.'],
      ['¿Quién lo usará y en qué?', 'Roles, cuántas personas, móvil u ordenador, qué idiomas.'],
      ['¿Con qué debe conectarse?', 'Su ERP, tienda, contabilidad, correo, hojas de cálculo u otras herramientas.'],
      ['¿Cómo se ve «terminado»?', 'Un resultado que pueda medir el día en que se pone en marcha.'],
      ['¿Qué datos son sensibles?', 'Los datos personales, de pago o de salud cambian cómo debe construirse un sistema.'],
      ['¿Para cuándo y por qué?', '¿Una fecha fija (lanzamiento, temporada, ley) o un deseo? Ambos valen; diga cuál.'],
    ],
    outro: 'Cuando esté listo, envíenos sus respuestas. La primera conversación es gratuita y un NDA precede a cualquier detalle.',
  },
}

/** Words shared by every email, per language. */
const common = {
  en: { hello: 'Hello,', sign: 'The BLAKRA team', start: 'Start a project', unsub: 'Unsubscribe from these emails', why: 'You receive this because this address asked for our project brief at blakra.us.' },
  de: { hello: 'Guten Tag,', sign: 'Das BLAKRA-Team', start: 'Projekt starten', unsub: 'Von diesen E-Mails abmelden', why: 'Sie erhalten diese E-Mail, weil mit dieser Adresse unser Projekt-Briefing auf blakra.us angefordert wurde.' },
  fr: { hello: 'Bonjour,', sign: 'L’équipe BLAKRA', start: 'Lancer un projet', unsub: 'Se désabonner de ces e-mails', why: 'Vous recevez cet e-mail car cette adresse a demandé notre cahier de projet sur blakra.us.' },
  es: { hello: 'Hola:', sign: 'El equipo de BLAKRA', start: 'Empezar un proyecto', unsub: 'Darse de baja de estos correos', why: 'Recibe este correo porque esta dirección pidió nuestro brief de proyecto en blakra.us.' },
}

const copy = {
  autoReply: {
    en: { subject: 'We have your message — BLAKRA', body: ['Thank you for writing to BLAKRA. Your message has reached us.', 'Within 24 hours, an engineer who would build it replies with a first read: what it involves, the risks we see and a clear first step.', 'The first conversation is free, and an NDA comes before any details. If you want to add something, simply reply to this email.'], ps: 'Did not write to us? Then someone typed your address by mistake; you can ignore this email and you will hear nothing more.' },
    de: { subject: 'Ihre Nachricht ist angekommen — BLAKRA', body: ['Danke, dass Sie BLAKRA geschrieben haben. Ihre Nachricht ist bei uns angekommen.', 'Innerhalb von 24 Stunden antwortet ein Engineer, der es bauen würde, mit einer ersten Einschätzung: was es umfasst, welche Risiken wir sehen und ein klarer erster Schritt.', 'Das erste Gespräch ist kostenlos, und vor allen Details steht eine NDA. Wenn Sie etwas ergänzen möchten, antworten Sie einfach auf diese E-Mail.'], ps: 'Sie haben uns nicht geschrieben? Dann hat jemand Ihre Adresse versehentlich eingegeben; Sie können diese E-Mail ignorieren und hören nichts mehr von uns.' },
    fr: { subject: 'Nous avons bien reçu votre message — BLAKRA', body: ['Merci d’avoir écrit à BLAKRA. Votre message nous est bien parvenu.', 'Sous 24 heures, un ingénieur qui le construirait vous répond avec une première analyse : ce que cela implique, les risques que nous voyons et une première étape claire.', 'Le premier échange est gratuit, et un NDA précède tout détail. Pour ajouter quelque chose, répondez simplement à cet e-mail.'], ps: 'Vous ne nous avez pas écrit ? Quelqu’un a saisi votre adresse par erreur ; ignorez cet e-mail, vous n’aurez plus de nouvelles.' },
    es: { subject: 'Hemos recibido su mensaje — BLAKRA', body: ['Gracias por escribir a BLAKRA. Su mensaje nos ha llegado.', 'En 24 horas, un ingeniero que lo construiría le responde con una primera lectura: qué implica, qué riesgos vemos y un primer paso claro.', 'La primera conversación es gratuita y un NDA precede a cualquier detalle. Si quiere añadir algo, responda a este correo.'], ps: '¿No nos ha escrito? Alguien escribió su dirección por error; ignore este correo y no sabrá nada más de nosotros.' },
  },
  confirm: {
    en: { subject: 'Confirm to get your project brief — BLAKRA', body: ['Someone (hopefully you) asked for the BLAKRA project brief with this address.', 'Confirm with the button below and the brief arrives in a minute, followed by two short emails over the next week. You can unsubscribe at any time.'], button: 'Send me the brief', ps: 'Did not ask for it? Ignore this email and nothing more will be sent.' },
    de: { subject: 'Bestätigen Sie, um Ihr Projekt-Briefing zu erhalten — BLAKRA', body: ['Jemand (hoffentlich Sie) hat mit dieser Adresse das BLAKRA-Projekt-Briefing angefordert.', 'Bestätigen Sie mit dem Button unten, dann kommt das Briefing in einer Minute, gefolgt von zwei kurzen E-Mails in der nächsten Woche. Sie können sich jederzeit abmelden.'], button: 'Briefing senden', ps: 'Nicht angefordert? Ignorieren Sie diese E-Mail, dann wird nichts weiter gesendet.' },
    fr: { subject: 'Confirmez pour recevoir votre cahier de projet — BLAKRA', body: ['Quelqu’un (vous, espérons-le) a demandé le cahier de projet BLAKRA avec cette adresse.', 'Confirmez avec le bouton ci-dessous : le cahier arrive dans une minute, suivi de deux courts e-mails la semaine suivante. Désabonnement possible à tout moment.'], button: 'Recevoir le cahier', ps: 'Vous ne l’avez pas demandé ? Ignorez cet e-mail, rien d’autre ne sera envoyé.' },
    es: { subject: 'Confirme para recibir su brief de proyecto — BLAKRA', body: ['Alguien (esperamos que usted) pidió el brief de proyecto de BLAKRA con esta dirección.', 'Confirme con el botón de abajo y el brief llegará en un minuto, seguido de dos correos breves durante la próxima semana. Puede darse de baja cuando quiera.'], button: 'Enviarme el brief', ps: '¿No lo pidió? Ignore este correo y no se enviará nada más.' },
  },
  guide: {
    en: { subject: 'Your project brief: 7 questions — BLAKRA', body: ['Here is the brief you asked for.'] },
    de: { subject: 'Ihr Projekt-Briefing: 7 Fragen — BLAKRA', body: ['Hier ist das Briefing, das Sie angefordert haben.'] },
    fr: { subject: 'Votre cahier de projet : 7 questions — BLAKRA', body: ['Voici le cahier que vous avez demandé.'] },
    es: { subject: 'Su brief de proyecto: 7 preguntas — BLAKRA', body: ['Aquí tiene el brief que pidió.'] },
  },
  followUp1: {
    en: { subject: 'Why every project starts with a free conversation — BLAKRA', body: ['A fixed price needs a clear scope, and a clear scope needs one honest conversation first.', 'That is why the first conversation is free. We go through your answers to the brief, name the risks we see, and propose a clear first step with a fixed price. Your details stay under NDA.', 'No brief yet? Three of the seven questions are enough to start: what happens today, what it costs you, and what “done” looks like.'] },
    de: { subject: 'Warum jedes Projekt mit einem kostenlosen Gespräch beginnt — BLAKRA', body: ['Ein Festpreis braucht einen klaren Umfang, und ein klarer Umfang braucht zuerst ein ehrliches Gespräch.', 'Darum ist das erste Gespräch kostenlos. Wir gehen Ihre Antworten zum Briefing durch, benennen die Risiken, die wir sehen, und schlagen einen klaren ersten Schritt zum Festpreis vor. Ihre Angaben bleiben unter NDA.', 'Noch kein Briefing? Drei der sieben Fragen reichen für den Anfang: was heute passiert, was es Sie kostet und woran Sie „fertig“ erkennen.'] },
    fr: { subject: 'Pourquoi chaque projet commence par un échange gratuit — BLAKRA', body: ['Un prix fixe demande un périmètre clair, et un périmètre clair demande d’abord un échange franc.', 'C’est pourquoi le premier échange est gratuit. Nous parcourons vos réponses au cahier, nommons les risques que nous voyons et proposons une première étape claire à prix fixe. Vos informations restent sous NDA.', 'Pas encore de cahier ? Trois des sept questions suffisent pour commencer : ce qui se passe aujourd’hui, ce que cela vous coûte et à quoi ressemble « terminé ».'] },
    es: { subject: 'Por qué cada proyecto empieza con una conversación gratuita — BLAKRA', body: ['Un precio fijo necesita un alcance claro, y un alcance claro necesita primero una conversación honesta.', 'Por eso la primera conversación es gratuita. Repasamos sus respuestas al brief, nombramos los riesgos que vemos y proponemos un primer paso claro a precio fijo. Sus datos quedan bajo NDA.', '¿Aún sin brief? Tres de las siete preguntas bastan para empezar: qué ocurre hoy, cuánto le cuesta y cómo se ve «terminado».'] },
  },
  followUp2: {
    en: { subject: 'Ready when you are — BLAKRA', body: ['This is the last email in this short series.', 'When you are ready, describe the work in one sentence on our site. Within 24 hours, an engineer who would build it replies with a first read: what it involves, the risks we see and a clear first step.', 'Or simply reply to this email.'] },
    de: { subject: 'Bereit, wenn Sie es sind — BLAKRA', body: ['Dies ist die letzte E-Mail dieser kurzen Reihe.', 'Wenn Sie so weit sind, beschreiben Sie die Arbeit in einem Satz auf unserer Website. Innerhalb von 24 Stunden antwortet ein Engineer, der es bauen würde, mit einer ersten Einschätzung: was es umfasst, welche Risiken wir sehen und ein klarer erster Schritt.', 'Oder antworten Sie einfach auf diese E-Mail.'] },
    fr: { subject: 'Prêts quand vous l’êtes — BLAKRA', body: ['Voici le dernier e-mail de cette courte série.', 'Quand vous êtes prêt, décrivez le travail en une phrase sur notre site. Sous 24 heures, un ingénieur qui le construirait vous répond avec une première analyse : ce que cela implique, les risques que nous voyons et une première étape claire.', 'Ou répondez simplement à cet e-mail.'] },
    es: { subject: 'Listos cuando usted lo esté — BLAKRA', body: ['Este es el último correo de esta breve serie.', 'Cuando esté listo, describa el trabajo en una frase en nuestro sitio. En 24 horas, un ingeniero que lo construiría le responde con una primera lectura: qué implica, qué riesgos vemos y un primer paso claro.', 'O simplemente responda a este correo.'] },
  },
}

/** Days after confirmation at which each follow-up is scheduled (Resend allows up to 30). */
export const FOLLOW_UPS = [
  { kind: 'followUp1', days: 3 },
  { kind: 'followUp2', days: 7 },
]

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/**
 * Builds one email: { subject, text, html }.
 * kind: autoReply | confirm | guide | followUp1 | followUp2
 * links: { site, confirm?, unsubscribe? } absolute URLs (site is the start-a-project page).
 */
export function build(kind, lang, links) {
  const l = pickLang(lang)
  const c = copy[kind]?.[l]
  if (!c) throw new Error(`unknown email ${kind}`)
  const w = common[l]
  const blocks = [] // [{ type: 'p'|'button'|'brief'|'small', ... }]
  blocks.push({ type: 'p', text: w.hello })
  for (const p of c.body) blocks.push({ type: 'p', text: p })
  if (kind === 'confirm') blocks.push({ type: 'button', text: c.button, href: links.confirm })
  if (kind === 'guide') blocks.push({ type: 'brief', brief: brief[l] })
  if (kind !== 'confirm') blocks.push({ type: 'button', text: w.start, href: links.site })
  blocks.push({ type: 'p', text: w.sign })
  if (c.ps) blocks.push({ type: 'small', text: c.ps })
  const marketing = kind === 'guide' || kind.startsWith('followUp')
  if (marketing) blocks.push({ type: 'small', text: w.why }, { type: 'unsub', text: w.unsub, href: links.unsubscribe })

  const text = blocks
    .map((b) => {
      if (b.type === 'button' || b.type === 'unsub') return `${b.text}: ${b.href}`
      if (b.type === 'brief') return [b.brief.title.toUpperCase(), b.brief.intro, ...b.brief.items.map(([q, a], k) => `${k + 1}. ${q}\n   ${a}`), b.brief.outro].join('\n\n')
      return b.text
    })
    .join('\n\n')

  const gold = '#b8892d'
  const html = `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.subject)}</title></head>
<body style="margin:0;background:#f4f1ea;font-family:Georgia,'Times New Roman',serif;color:#14120f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ea"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px">
<tr><td style="background:#0b0a09;border-radius:12px 12px 0 0;padding:22px 32px;color:${gold};font:600 15px/1 Arial,sans-serif;letter-spacing:.32em">BLAKRA</td></tr>
<tr><td style="padding:28px 32px 32px;font-size:16px;line-height:1.6">
${blocks
  .map((b) => {
    if (b.type === 'p') return `<p style="margin:0 0 16px">${esc(b.text)}</p>`
    if (b.type === 'small') return `<p style="margin:16px 0 0;font:13px/1.5 Arial,sans-serif;color:#6b655c">${esc(b.text)}</p>`
    if (b.type === 'unsub') return `<p style="margin:8px 0 0;font:13px/1.5 Arial,sans-serif"><a href="${esc(b.href)}" style="color:#6b655c">${esc(b.text)}</a></p>`
    if (b.type === 'button') return `<p style="margin:24px 0"><a href="${esc(b.href)}" style="display:inline-block;background:${gold};color:#0b0a09;text-decoration:none;font:600 15px/1 Arial,sans-serif;padding:14px 24px;border-radius:999px">${esc(b.text)}</a></p>`
    const r = b.brief
    return `<h2 style="font-size:22px;line-height:1.3;margin:24px 0 12px">${esc(r.title)}</h2><p style="margin:0 0 16px">${esc(r.intro)}</p><ol style="margin:0 0 16px;padding-left:22px">${r.items
      .map(([q, a]) => `<li style="margin:0 0 12px"><strong>${esc(q)}</strong><br><span style="color:#4a453e">${esc(a)}</span></li>`)
      .join('')}</ol><p style="margin:0 0 16px">${esc(r.outro)}</p>`
  })
  .join('\n')}
</td></tr></table></td></tr></table></body></html>`
  return { subject: c.subject, text, html }
}

/** Short page shown after a confirm or unsubscribe link is opened. */
const pages = {
  confirmed: { en: ['Confirmed', 'Your project brief is on its way. Check your inbox in a minute.'], de: ['Bestätigt', 'Ihr Projekt-Briefing ist unterwegs. Sehen Sie in einer Minute in Ihr Postfach.'], fr: ['Confirmé', 'Votre cahier de projet est en route. Consultez votre boîte de réception dans une minute.'], es: ['Confirmado', 'Su brief de proyecto va en camino. Revise su bandeja de entrada en un minuto.'] },
  unsubscribed: { en: ['Unsubscribed', 'You will receive no more emails from this series.'], de: ['Abgemeldet', 'Sie erhalten keine weiteren E-Mails aus dieser Reihe.'], fr: ['Désabonné', 'Vous ne recevrez plus d’e-mails de cette série.'], es: ['Baja confirmada', 'No recibirá más correos de esta serie.'] },
  invalid: { en: ['Link not valid', 'This link is incomplete or has expired.'], de: ['Link ungültig', 'Dieser Link ist unvollständig oder abgelaufen.'], fr: ['Lien non valide', 'Ce lien est incomplet ou a expiré.'], es: ['Enlace no válido', 'Este enlace está incompleto o ha caducado.'] },
}
const back = { en: 'Back to blakra.us', de: 'Zurück zu blakra.us', fr: 'Retour à blakra.us', es: 'Volver a blakra.us' }

export function page(kind, lang, site) {
  const l = pickLang(lang)
  const [h, p] = pages[kind][l]
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(h)} — BLAKRA</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0a09;color:#f4f1ea;font-family:Georgia,serif;text-align:center"><main style="padding:24px;max-width:480px">
<p style="color:#b8892d;font:600 14px Arial,sans-serif;letter-spacing:.32em">BLAKRA</p><h1 style="font-weight:400">${esc(h)}</h1><p style="line-height:1.6">${esc(p)}</p>
<p><a href="${esc(site)}" style="color:#b8892d">${esc(back[l])}</a></p></main></body></html>`
}
