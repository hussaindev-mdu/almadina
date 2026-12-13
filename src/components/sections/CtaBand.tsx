import { Link } from 'react-router-dom'
import { site, whatsappLink } from '../../config/site'
import { routePath } from '../../config/routes'
import { useLocale } from '../../i18n'
import { Icon } from '../ui/Icon'

/** Closing call band: the one action, at the end of every page except Contact. */
export function CtaBand() {
  const { t, locale } = useLocale()
  return (
    <section className="section border-t border-hairline" aria-labelledby="band-title">
      <div className="container-x">
        <div className="cta-band card relative overflow-hidden px-6 py-12 md:px-14 md:py-16">
          <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <h2 id="band-title" className="t-display-lg text-ink">{t.band.title}</h2>
              <p className="t-body-lg mt-3 text-ink-muted">{t.band.text}</p>
              <a href={site.phone.tel} dir="ltr" className="contact-number mt-6 inline-block text-ink transition-colors hover:text-ice-soft" >
                {site.phone.display}
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:w-[22rem] lg:grid-cols-1">
              <a href={site.phone.tel} className="btn btn-lg btn-call">
                <Icon name="phone" size={20} />
                {t.hero.call}
              </a>
              <a href={whatsappLink(t.hero.waMessage)} target="_blank" rel="noopener" className="btn btn-lg btn-wa">
                <Icon name="whatsapp" size={20} className="wa-glyph" />
                {t.hero.whatsapp}
              </a>
              <Link to={routePath(locale, 'contact')} className="btn btn-quiet sm:col-span-2 lg:col-span-1">
                {t.band.book}
                <Icon name="arrow" size={18} className="flip-rtl" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
