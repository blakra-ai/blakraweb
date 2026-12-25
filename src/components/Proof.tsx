import { testimonials } from '../content/shared'
import { useI18n } from '../i18n'
import { demoPlaceholders } from '../lib/flags'
import s from './Proof.module.css'

/**
 * Social proof inside Selected client work: the clients' own words. Real quotes come only from
 * src/content/shared.ts (approved in writing). With none, nothing renders on blakra.us; a demo build
 * shows three marked empty slots, with grey lines where the words will go, so no quote is invented.
 */
export function Proof() {
  const { t } = useI18n()
  const real = testimonials.length > 0
  if (!real && !demoPlaceholders) return null
  return (
    <div className={s.proof} aria-labelledby="proof-title">
      <div className={s.head}>
        <p className="eyebrow mono">{t.proof.eyebrow}</p>
        <h3 id="proof-title" className="h2">
          {t.proof.title}
        </h3>
      </div>
      <ul className={s.quotes}>
        {real
          ? testimonials.map((q) => (
              <li key={q.quote} className={s.quote}>
                <blockquote>
                  <p>“{q.quote}”</p>
                </blockquote>
                <p className={s.who}>
                  <b>{q.name}</b>
                  <span>{q.role}</span>
                </p>
              </li>
            ))
          : [0, 1, 2].map((k) => (
              <li key={k} className={`${s.quote} ${s.slot}`}>
                <span className={s.badge}>{t.proof.placeholder}</span>
                <span className={s.lines} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={s.who} aria-hidden="true">
                  <i className={s.avatar} />
                  <i className={s.nameLine} />
                </span>
              </li>
            ))}
      </ul>
    </div>
  )
}
