import { useEffect, type JSX } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { defaultLocale, locales, type Locale } from '../config/site'
import { routePath, type PageId } from '../config/routes'
import { LocaleContext, makeLocaleValue } from '../i18n'
import { PageContext } from '../lib/page'
import { SeoHead } from '../components/seo/SeoHead'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { StickyActionBar } from '../components/layout/StickyActionBar'
import { FloatingWhatsApp } from '../components/layout/FloatingWhatsApp'
import { Hero } from '../components/hero/Hero'
import { Services } from '../components/sections/Services'
import { HowItWorks } from '../components/sections/HowItWorks'
import { AboutNasir } from '../components/sections/AboutNasir'
import { WhyUs } from '../components/sections/WhyUs'
import { ServiceAreas } from '../components/sections/ServiceAreas'
import { Reviews } from '../components/sections/Reviews'
import { Faq } from '../components/sections/Faq'
import { Contact } from '../components/sections/Contact'
import { CtaBand } from '../components/sections/CtaBand'

/** What each route shows. The first section of a sub-page carries the page's h1 (`lead`). */
const content: Record<PageId, () => JSX.Element> = {
  home: () => (
    <>
      <Hero />
      <Services />
      <HowItWorks />
      <WhyUs />
      <Reviews />
      <Faq />
      <CtaBand />
    </>
  ),
  services: () => (
    <>
      <Services lead />
      <WhyUs />
      <CtaBand />
    </>
  ),
  how: () => (
    <>
      <HowItWorks lead />
      <ServiceAreas />
      <CtaBand />
    </>
  ),
  about: () => (
    <>
      <AboutNasir lead />
      <WhyUs />
      <ServiceAreas />
      <CtaBand />
    </>
  ),
  contact: () => (
    <>
      <Contact lead />
      <ServiceAreas />
    </>
  ),
}

/** Client-side navigation between pages: start at the top (or at the #hash). */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export function makePage(page: PageId) {
  return function SitePage() {
    const { pathname } = useLocation()
    const lang = pathname.split('/').filter(Boolean)[0]
    if (!locales.includes(lang as Locale)) return <Navigate to={routePath(defaultLocale, 'home')} replace />
    const locale = lang as Locale
    const value = makeLocaleValue(locale)
    const Content = content[page]
    return (
      <LocaleContext.Provider value={value}>
        <PageContext.Provider value={page}>
          <SeoHead locale={locale} page={page} />
          <ScrollManager />
          <div dir={value.dir} lang={locale}>
            <Navbar />
            <main id="main" tabIndex={-1} className="outline-none">
              <Content />
            </main>
            <Footer />
            <StickyActionBar initialHidden={page === 'home'} />
            <FloatingWhatsApp />
          </div>
        </PageContext.Provider>
      </LocaleContext.Provider>
    )
  }
}
