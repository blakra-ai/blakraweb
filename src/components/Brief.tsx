import { useRef, useState, type FormEvent } from 'react'
import { withBase } from '../base'
import { locales, useI18n } from '../i18n'
import { demoPlaceholders, subscribeEndpoint } from '../lib/flags'
import { sendSignup, validateSignup, type SignupError } from '../lib/subscribe'
import s from './Brief.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

/** The four emails a signup leads to, as named in scripts/email-previews.mjs. */
const previewFiles = ['confirm', 'guide', 'follow-up-1', 'follow-up-2'] as const

/**
 * The free project brief, for visitors not ready to write yet: one email field under the contact
 * form. Double opt-in (server/contact/server.mjs): the server only sends a confirmation email; the
 * brief and two follow-ups go out after the visitor confirms. A demo build sends nothing and links to
 * previews of those four emails instead.
 */
export function Brief() {
  const { t, locale } = useI18n()
  const b = t.brief
  const lang = locales[locale].lang
  const doneRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<SignupError | null>(null)
  const sending = status === 'sending'

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending) return
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '')
    const found = validateSignup(email)
    setError(found)
    if (found) {
      e.currentTarget.querySelector<HTMLInputElement>('[name="email"]')?.focus()
      return
    }
    if (!subscribeEndpoint) {
      // Demo build: nothing is sent.
      setStatus('sent')
      requestAnimationFrame(() => doneRef.current?.focus())
      return
    }
    setStatus('sending')
    const result = await sendSignup(subscribeEndpoint, email, {
      website: String(data.get('website') ?? ''),
      elapsedMs: performance.now(),
      lang,
    })
    setStatus(result === 'failed' ? 'failed' : 'sent')
    if (result !== 'failed') requestAnimationFrame(() => doneRef.current?.focus())
  }

  return (
    <aside className={s.brief} aria-labelledby="brief-title">
      <p className={`mono ${s.eyebrow}`}>{b.eyebrow}</p>
      <h3 id="brief-title" className={s.title}>
        {b.title}
      </h3>
      <p className={s.lede}>{b.lede}</p>
      {status === 'sent' ? (
        <div ref={doneRef} className={s.done} role="status" tabIndex={-1}>
          <p>{b.success}</p>
          {demoPlaceholders && (
            <>
              <p className={s.demo}>{b.demoPreview}</p>
              <ul className={s.list}>
                {previewFiles.map((f, k) => (
                  <li key={f}>
                    <a href={withBase(`/emails/${lang}/${f}.html`)} target="_blank" rel="noopener">
                      {b.demoEmails[k]}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <form className={s.form} method="post" noValidate onSubmit={onSubmit} aria-busy={sending || undefined}>
          <label htmlFor="brief-email" className={`mono ${s.label}`}>
            {b.email}
          </label>
          <div className={s.row}>
            <input
              id="brief-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              className={s.control}
              disabled={sending}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'brief-error brief-consent' : 'brief-consent'}
            />
            <button type="submit" className={`pill ${s.submit}`} disabled={sending}>
              {sending ? b.submitting : b.submit}
            </button>
          </div>
          {error && (
            <p id="brief-error" className={s.error}>
              {b.errors[error]}
            </p>
          )}
          <div className={s.trap} aria-hidden="true">
            <label>
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div role="alert">{status === 'failed' && <p className={s.error}>{b.failure}</p>}</div>
          <p id="brief-consent" className={s.consent}>
            {b.consent}
          </p>
        </form>
      )}
    </aside>
  )
}
