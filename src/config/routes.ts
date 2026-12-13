import routes from './routes.json'
import { site, type Locale } from './site'

export type PageId = 'home' | 'services' | 'how' | 'about' | 'contact'
export const pages = routes.pages as { id: PageId; slug: string }[]
export const slugOf = (id: PageId) => pages.find((p) => p.id === id)!.slug

/** Router path (inside the base path), e.g. /ar/services/ */
export const routePath = (locale: Locale, id: PageId) => {
  const slug = slugOf(id)
  return `/${locale}/${slug ? slug + '/' : ''}`
}
/** Absolute public URL, e.g. https://…/almadina/ar/services/ */
export const pageUrl = (locale: Locale, id: PageId) => `${site.url}${routePath(locale, id)}`
export const pageIdFromSlug = (slug: string | undefined): PageId | null =>
  pages.find((p) => p.slug === (slug ?? ''))?.id ?? null
