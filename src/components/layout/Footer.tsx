import { Link } from 'react-router-dom'
import { locales, site, whatsappLink } from '../../config/site'
import { routePath } from '../../config/routes'
import { useLocale } from '../../i18n'
import { Icon } from '../ui/Icon'
import { LogoMark } from '../ui/Logo'

export function Footer() {
  const { t, locale } = useLocale()
  const year = new Date().getFullYear()
  const links = [
    { to: routePath(locale, 'home'), label: t.breadcrumbHome },
    { to: routePath(locale, 'services'), label: t.nav.services },
    { to: routePath(locale, 'how'), label: t.nav.how },
    { to: routePath(locale, 'about'), label: t.nav.about },
    { to: routePath(locale, 'contact'), label: t.nav.contact },
  ]
  return (
    <footer className="border-t border-hairline bg-surface-1/40">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark size={48} />
            <p className="t-card-title text-ink">{site.name[locale]}</p>
          </div>
          <p className="mt-4 max-w-[36ch] text-ink-muted">{t.footer.tagline}</p>
          {/* The name in all three languages */}
          <ul className="mt-6 space-y-1 text-ink-subtle">
            {locales
              .filter((l) => l !== locale)
              .map((l) => (
                <li key={l}>
                  <span lang={l} dir={l === 'en' ? 'ltr' : 'rtl'}>{site.name[l]}</span>
                </li>
              ))}
          </ul>
        </div>

        <nav aria-label={t.footer.quick}>
          <h2 className="t-label mb-4 text-ink-subtle">{t.footer.quick}</h2>
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="inline-flex min-h-11 items-center text-ink-muted transition-colors hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="t-label mb-4 text-ink-subtle">{t.footer.contact}</h2>
          <ul className="space-y-1">
            <li>
              <a href={site.phone.tel} className="inline-flex min-h-11 items-center gap-3 text-ink transition-colors hover:text-ice-soft">
                <Icon name="phone" size={18} className="text-ice" />
                <span dir="ltr">{site.phone.international}</span>
              </a>
            </li>
            <li>
              <a href={whatsappLink(t.hero.waMessage)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-3 text-ink transition-colors hover:text-ice-soft">
                <Icon name="whatsapp" size={18} className="text-whatsapp" />
                {t.cta.whatsapp}
              </a>
            </li>
            <li className="flex min-h-11 items-center gap-3 text-ink-muted">
              <Icon name="pin" size={18} className="text-ice" />
              {t.footer.location}
            </li>
            <li className="flex min-h-11 items-center gap-3 text-ink-muted">
              <Icon name="clock" size={18} className="text-ice" />
              {t.contact.available}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-hairline">
        <p className="container-x t-body-sm py-6 text-ink-subtle">
          © {year} {site.name[locale]}. {t.footer.rights}
        </p>
      </div>
    </footer>
  )
}
