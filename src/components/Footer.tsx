import { company } from '../content/shared'
import { useI18n } from '../i18n'
import { useMotion } from '../motion/MotionProvider'
import { pathFor, type Route } from '../routes'
import { Mark, Wordmark } from './Header'
import { LanguageSwitch } from './LanguageSwitch'
import { Section } from './Section'
import s from './Footer.module.css'

/**
 * The footer as the site's end card, on ink: the brand line and the address set large (every page
 * already ends in a call to action just above), the site's map in four short columns, then the name itself drawn across the full width with the
 * black hole's orbit turning slowly behind it (still under reduced motion), and the fine print.
 */
export function Footer({ route }: { route: Route }) {
  const { t, locale } = useI18n()
  const { userOff, systemReduced, setUserOff } = useMotion()
  const home = pathFor('home', locale)
  const groups = [
    {
      title: t.footer.explore,
      links: [
        { label: t.ui.nav.services, href: pathFor('services', locale) },
        { label: t.ui.nav.work, href: `${home}#work` },
        { label: t.ui.nav.engine, href: `${home}#stage` },
        { label: t.ui.nav.products, href: `${home}#products` },
      ],
    },
    {
      title: t.footer.company,
      links: [
        { label: t.ui.nav.about, href: pathFor('about', locale) },
        { label: t.ui.nav.people, href: `${home}#people` },
        { label: t.footer.investors, href: pathFor('investors', locale) },
      ],
    },
    {
      title: t.footer.legalGroup,
      links: [
        { label: t.footer.privacy, href: pathFor('privacy', locale) },
        { label: t.footer.legal, href: pathFor('legal', locale) },
      ],
    },
  ]
  return (
    <Section as="footer" className={`dark ${s.footer}`} data-end={route.id === 'home' ? '' : undefined}>
      <div className={s.orbit} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className={s.cta}>
        <p className={s.ctaTitle}>{t.footer.line}</p>
        <a className={s.email} href={`mailto:${company.email}`}>
          {company.email} <span aria-hidden="true">↗</span>
        </a>
      </div>

      <nav className={s.map} aria-label="Footer">
        {groups.map((g) => (
          <div key={g.title} className={s.group}>
            <p className="mono">{g.title}</p>
            <ul>
              {g.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className={s.group}>
          <p className="mono">{t.footer.follow}</p>
          <ul>
            {company.social.map((l) => (
              <li key={l.href}>
                <a href={l.href} rel="me noopener" target="_blank">
                  {l.label}
                  <span className="sr-only"> ({t.ui.newTab})</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className={s.join}>
          {t.footer.join} <a href={`mailto:${company.email}`}>{company.email}</a>
        </p>
      </nav>

      <p className={s.word} aria-hidden="true">
        <Mark className={s.wordMark} />
        <Wordmark className={s.wordType} />
      </p>

      <div className={s.bottom}>
        <LanguageSwitch route={route} variant="footer" />
        <div className={s.end}>
          {!systemReduced && (
            <button type="button" className={s.motion} role="switch" aria-checked={!userOff} onClick={() => setUserOff(!userOff)}>
              {t.ui.motion} <span aria-hidden="true">{userOff ? t.ui.off : t.ui.on}</span>
            </button>
          )}
          <a className={s.top} href="#main">
            {t.footer.backToTop} <span aria-hidden="true">↑</span>
          </a>
          {/* The year is the build's; a visit after New Year before the next build keeps it quietly. */}
          <p className={s.legal} suppressHydrationWarning>
            © {company.founded}–{new Date().getFullYear()} {company.legalName}
          </p>
        </div>
      </div>
    </Section>
  )
}
