import type { RouteRecord } from 'vite-react-ssg'
import { ViteReactSSG } from 'vite-react-ssg'
import { locales } from './config/site'
import { pages, routePath } from './config/routes'
import { makePage } from './pages/SitePage'
import { RootRedirect } from './pages/RootRedirect'
import './styles/index.css'

/** /:lang/ and /:lang/<page>/ for every language, each pre-rendered to static HTML. */
export const routes: RouteRecord[] = [
  { path: '/', Component: RootRedirect },
  ...pages.map((p) => ({
    path: p.slug ? `/:lang/${p.slug}` : '/:lang',
    Component: makePage(p.id),
    getStaticPaths: () => locales.map((l) => routePath(l, p.id).replace(/\/$/, '')),
  })),
  { path: '*', Component: RootRedirect },
]

export const createRoot = ViteReactSSG({ routes, basename: import.meta.env.BASE_URL })
