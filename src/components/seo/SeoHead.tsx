import { Head } from 'vite-react-ssg'
import frames from '../../config/frames.json'
import { isRtl, locales, site, type Locale } from '../../config/site'
import { pageUrl, type PageId } from '../../config/routes'
import { dictionaries } from '../../i18n'
import plexArabic400 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2?url'
import plexArabic600 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2?url'
import plexArabic700 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2?url'
import nastaliq700 from '@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-700-normal.woff2?url'

/**
 * Faces preloaded per language so text paints in its own font straight away (no reflow when
 * the webfont swaps in). Arabic: every Plex weight in use (~40 KB each). Urdu: the heading face.
 */
const preloadFonts: Partial<Record<Locale, string[]>> = { ar: [plexArabic400, plexArabic600, plexArabic700], ur: [nastaliq700] }

const ogLocale: Record<Locale, string> = { ar: 'ar_SA', en: 'en_US', ur: 'ur_PK' }

export function SeoHead({ locale, page }: { locale: Locale; page: PageId }) {
  const t = dictionaries[locale]
  const url = pageUrl(locale, page)
  const meta = page === 'home' ? t.meta : t.pages[page]
  const ogImage = `${site.url}/og-image.jpg`
  const base = import.meta.env.BASE_URL

  const business = {
    '@context': 'https://schema.org',
    '@type': 'HVACBusiness',
    '@id': `${site.url}/#business`,
    name: site.name[locale],
    alternateName: locales.filter((l) => l !== locale).map((l) => site.name[l]),
    url: pageUrl(locale, 'home'),
    telephone: site.phone.e164,
    image: ogImage,
    logo: `${site.url}/${__HAS_LOGO__ ? 'logo.png' : 'icon-512.png'}`,
    description: t.meta.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.city[locale],
      addressCountry: site.countryCode,
    },
    areaServed: { '@type': 'City', name: site.city.en },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    employee: { '@type': 'Person', name: site.technician[locale], jobTitle: t.about.role },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t.nav.services,
      itemListElement: site.services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.name[locale], areaServed: site.city[locale] },
      })),
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phone.e164,
      contactType: 'customer service',
      availableLanguage: ['Arabic', 'English', 'Urdu'],
      hoursAvailable: 'Mo-Su 00:00-23:59',
    },
  }

  return (
    <Head>
      <html lang={locale} dir={isRtl(locale) ? 'rtl' : 'ltr'} />
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="keywords" content={t.meta.keywords} />
      <meta name="theme-color" content={frames.background} />
      <link rel="canonical" href={url} />
      {preloadFonts[locale]?.map((href) => (
        <link key={href} rel="preload" as="font" type="font/woff2" href={href} crossOrigin="anonymous" />
      ))}
      {locales.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={pageUrl(l, page)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={pageUrl('ar', page)} />
      <link rel="icon" type="image/png" sizes="32x32" href={`${base}favicon-32.png`} />
      <link rel="apple-touch-icon" href={`${base}apple-touch-icon.png`} />
      <link rel="manifest" href={`${base}site.webmanifest`} />
      {page === 'home' && <link rel="preload" as="image" href={`${base}frames/desktop/frame-0001.webp`} media="(min-width: 768px)" fetchPriority="high" />}
      {page === 'home' && <link rel="preload" as="image" href={`${base}frames/mobile/frame-0001.webp`} media="(max-width: 767px)" fetchPriority="high" />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name[locale]} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={t.meta.ogAlt} />
      <meta property="og:locale" content={ogLocale[locale]} />
      {locales
        .filter((l) => l !== locale)
        .map((l) => (
          <meta key={l} property="og:locale:alternate" content={ogLocale[l]} />
        ))}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={ogImage} />
      <script type="application/ld+json">{JSON.stringify(business)}</script>
    </Head>
  )
}
