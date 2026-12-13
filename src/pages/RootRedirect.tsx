import { useEffect } from 'react'
import { Head } from 'vite-react-ssg'
import { defaultLocale } from '../config/site'
import { pageUrl } from '../config/routes'

/** "/" → "/ar/". Static meta refresh for no-JS visitors and crawlers, JS replace for everyone else. */
export function RootRedirect() {
  const target = `${import.meta.env.BASE_URL}${defaultLocale}/`
  useEffect(() => {
    window.location.replace(target + window.location.hash)
  }, [target])
  return (
    <>
      <Head>
        <html lang="ar" dir="rtl" />
        <title>المدينة للتبريد جدة</title>
        <meta httpEquiv="refresh" content={`0; url=${target}`} />
        <link rel="canonical" href={pageUrl(defaultLocale, 'home')} />
        <meta name="robots" content="noindex" />
      </Head>
      <p style={{ padding: 24 }}>
        <a href={target}>المدينة للتبريد جدة</a>
      </p>
    </>
  )
}
