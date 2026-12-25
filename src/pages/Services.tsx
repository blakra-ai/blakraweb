import { chakraColors, chakraOf, layerOrder, layerTech, needOrder, needs } from '../content/shared'
import { work } from '../content/work'
import { useI18n } from '../i18n'
import { Section } from '../components/Section'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { pathFor, workPath } from '../routes'
import { Closing, Ring, two } from './Inner'
import i from './Inner.module.css'
import a from './About.module.css'
import s from './Services.module.css'

const ROOT_UP = [...layerOrder].reverse()

/**
 * /services, the page a visitor who searched for a kind of system lands on: one card per service
 * (the picker's seven needs, with the layers each takes and the client project nearest to it),
 * then the seven layers with their tools, then how a project runs, then one call to action.
 * Every line is the home page's own copy, so the two can never disagree.
 */
export function Services() {
  const { t, locale } = useI18n()
  const sv = t.services
  const contact = pathFor('home', locale, '#contact')
  const head = (n: number, id: string, title: string, total = 3) => (
    <div className={`${a.head} ${s.head}`}>
      <p className="mono" aria-hidden="true">
        {two(n)} / {two(total)}
      </p>
      <h2 id={`${id}-title`} className="h2" data-focus tabIndex={-1}>
        {title}
      </h2>
    </div>
  )
  return (
    <Section className={i.page} surface="body" aria-labelledby="page-title">
      <header className={`dark ${i.window} ${a.hero}`}>
        <Ring className={a.heroRing} />
        <Breadcrumbs id="services" />
        <div className={a.heroWords}>
          <p className="eyebrow mono">{sv.eyebrow}</p>
          <h1 id="page-title" className={`h1 ${a.title}`}>
            {sv.title}
          </h1>
        </div>
        <p className={a.heroFoot}>{sv.lede}</p>
      </header>

      <section id="services-list" className={`${i.paper} ${a.section}`} aria-labelledby="services-list-title">
        {head(1, 'services-list', sv.needsTitle)}
        <ul className={s.cards}>
          {needOrder.map((id, k) => {
            const need = t.pulse.needs[id]
            const project = work.find((w) => w.slug === needs[id].work)!
            const layers = ROOT_UP.filter((l) => needs[id].layers.includes(l))
            return (
              <li key={id} className={s.card}>
                <span className="mono" aria-hidden="true">
                  {two(k + 1)}
                </span>
                <h3 className="h3">{need.tag}</h3>
                <p className={s.label}>{need.label}</p>
                <div className={s.uses}>
                  <p className="mono">{t.pulse.takes}</p>
                  <ul className={s.chips}>
                    {layers.map((l) => (
                      <li key={l} style={{ '--c': chakraColors[chakraOf[l]] } as React.CSSProperties}>
                        {t.engine.layers[l].name}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={s.actions}>
                  <a className={s.proof} href={workPath(project.slug, locale)}>
                    {t.pulse.proof}: <b>{project.name}</b> <span aria-hidden="true">→</span>
                  </a>
                  <a className={`pill ${s.cta}`} href={contact}>
                    {t.ui.cta}
                  </a>
                </div>
              </li>
            )
          })}
          <li className={`${s.card} ${s.all}`}>
            <span className="mono" aria-hidden="true">
              {two(needOrder.length + 1)}
            </span>
            <h3 className="h3">{t.pulse.allTag}</h3>
            <p className={s.label}>{t.pulse.all}</p>
            <div className={s.uses}>
              <p className="mono">{t.pulse.takes}</p>
              <ul className={s.chips}>
                {ROOT_UP.map((l) => (
                  <li key={l} style={{ '--c': chakraColors[chakraOf[l]] } as React.CSSProperties}>
                    {t.engine.layers[l].name}
                  </li>
                ))}
              </ul>
            </div>
            <div className={s.actions}>
              <a className={s.proof} href={pathFor('home', locale, '#work')}>
                <b>{t.work.all}</b> <span aria-hidden="true">→</span>
              </a>
              <a className={`pill ${s.cta}`} data-solid href={contact}>
                {t.ui.cta}
              </a>
            </div>
          </li>
        </ul>
      </section>

      <section id="services-layers" className={a.inkSection} aria-labelledby="services-layers-title">
        <div className={`dark ${i.window} ${a.ink}`}>
          {head(2, 'services-layers', sv.layersTitle)}
          <p className={a.inkLede}>{sv.layersLede}</p>
          <ol className={s.layers}>
            {layerOrder.map((l) => (
              <li key={l} style={{ '--c': chakraColors[chakraOf[l]] } as React.CSSProperties}>
                <span className={s.dot} aria-hidden="true" />
                <h3>{t.engine.layers[l].name}</h3>
                <p>{t.engine.layers[l].text}</p>
                <p className={`mono ${s.tech}`}>{layerTech[l].join(' · ')}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="services-process" className={`${i.paper} ${a.section}`} aria-labelledby="services-process-title">
        {head(3, 'services-process', sv.processTitle)}
        <p className={s.processLede}>{t.process.lede}</p>
        <ol className={`${a.steps} ${s.steps}`}>
          {t.process.steps.map((st) => (
            <li key={st.name}>
              <h3 className="h3">{st.name}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
        <ul className={s.terms}>
          {t.process.terms.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      <Closing eyebrow={t.contact.eyebrow} title={t.contact.title} text={t.contact.lede} cta={sv.cta} href={contact} />
    </Section>
  )
}
