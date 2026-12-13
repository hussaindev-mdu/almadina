import { Link } from 'react-router-dom'
import { Head } from 'vite-react-ssg'
import { pageUrl, routePath, type PageId } from '../../config/routes'
import { useLocale } from '../../i18n'
import { Icon } from './Icon'

export function Breadcrumb({ page }: { page: Exclude<PageId, 'home'> }) {
  const { t, locale } = useLocale()
  const label = t.pages[page].label
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: pageUrl(locale, 'home') },
      { '@type': 'ListItem', position: 2, name: label, item: pageUrl(locale, page) },
    ],
  }
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <Head>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>
      <ol className="t-body-sm flex items-center gap-2 text-ink-subtle">
        <li>
          <Link to={routePath(locale, 'home')} className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
            {t.breadcrumbHome}
          </Link>
        </li>
        <li aria-hidden="true"><Icon name="chevron" size={14} className="-rotate-90 rtl:rotate-90" /></li>
        <li aria-current="page" className="text-ink-muted">{label}</li>
      </ol>
    </nav>
  )
}
