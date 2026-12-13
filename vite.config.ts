import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync } from 'node:fs'
import { site, locales } from './src/config/site.ts'
import routes from './src/config/routes.json' with { type: 'json' }

// `base` comes from site.ts so GitHub Pages (/almadina/) and a custom domain (/) both work.
export default defineConfig({
  base: process.env.BASE_PATH ?? site.basePath,
  plugins: [react(), tailwindcss()],
  define: {
    // Build-time asset checks so the static HTML never references a missing file.
    __HAS_LOGO__: JSON.stringify(existsSync('public/logo.png')),
    __HAS_NASIR_PHOTO__: JSON.stringify(existsSync('public/nasir.jpg')),
  },
  ssgOptions: {
    dirStyle: 'nested',
    script: 'async',
    // CSS is ~10 KB gzipped: one render-blocking file beats critical-CSS inlining
    // (Beasties cannot parse :lang(), which the per-language type system relies on).
    beastiesOptions: false,
    includedRoutes: () => ['/', ...locales.flatMap((l) => routes.pages.map((p) => (p.slug ? `/${l}/${p.slug}` : `/${l}`)))],
  },
})
