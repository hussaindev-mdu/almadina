#!/usr/bin/env node
/**
 * After vite-react-ssg: sitemap.xml (with hreflang), robots.txt, 404.html, .nojekyll,
 * a guaranteed lang/dir on every page's <html>, and a reminder of open PLACEHOLDERs.
 */
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const siteSrc = await fs.readFile(path.join(root, 'src/config/site.ts'), 'utf8')
const siteUrl = (process.env.SITE_URL ?? siteSrc.match(/url:\s*'([^']+)'/)[1]).replace(/\/$/, '')
const locales = ['ar', 'en', 'ur']
const dirOf = (l) => (l === 'en' ? 'ltr' : 'rtl')
const today = new Date().toISOString().slice(0, 10)
const { pages } = JSON.parse(await fs.readFile(path.join(root, 'src/config/routes.json'), 'utf8'))
const rel = (l, slug) => `${l}/${slug ? slug + '/' : ''}`

// 1. lang/dir on <html> for each locale page (belt and braces over the Head component).
for (const l of locales) for (const { slug } of pages) {
  const file = path.join(dist, rel(l, slug), 'index.html')
  if (!existsSync(file)) throw new Error(`Missing pre-rendered page: ${file}`)
  let html = await fs.readFile(file, 'utf8')
  html = html.replace(/<html[^>]*>/, (tag) => {
    let t = tag.replace(/\s(lang|dir)="[^"]*"/g, '')
    return t.replace('<html', `<html lang="${l}" dir="${dirOf(l)}"`)
  })
  await fs.writeFile(file, html)
}

// 2. sitemap.xml: every page in every language, with hreflang alternates
const urls = []
for (const { slug } of pages) {
  const alts = locales.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${siteUrl}/${rel(l, slug)}"/>`).join('\n')
  for (const l of locales) {
    urls.push(`  <url>
    <loc>${siteUrl}/${rel(l, slug)}</loc>
    <lastmod>${today}</lastmod>
    <priority>${slug ? '0.8' : l === 'ar' ? '1.0' : '0.9'}</priority>
${alts}
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/${rel('ar', slug)}"/>
  </url>`)
  }
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
await fs.writeFile(path.join(dist, 'sitemap.xml'), sitemap)

// 3. robots.txt
await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)

// 4. GitHub Pages: unknown paths → the redirect page; skip Jekyll processing.
await fs.copyFile(path.join(dist, 'index.html'), path.join(dist, '404.html'))
await fs.writeFile(path.join(dist, '.nojekyll'), '')

// 5. Never deploy source frames.
await fs.rm(path.join(dist, 'source-frames'), { recursive: true, force: true })

// 6. PLACEHOLDER reminder
const open = []
if (/placeholder:\s*true/.test(siteSrc)) open.push('reviews are examples (site.ts → reviews)')
if (/PLACEHOLDER: service districts/.test(siteSrc)) open.push('service districts list (site.ts → districts)')
if (/TODO: confirm with the client that WhatsApp/.test(siteSrc)) open.push('WhatsApp number (site.ts → whatsapp)')
if (!existsSync(path.join(root, 'public/logo.png'))) open.push('public/logo.png missing (fallback mark in use)')
if (!existsSync(path.join(root, 'public/nasir.jpg'))) open.push('public/nasir.jpg missing (placeholder shown)')
console.log(`✓ postbuild: ${urls.length} URLs in sitemap.xml, robots.txt, 404.html, .nojekyll for ${siteUrl}`)
if (open.length) console.log('⚠ Before launch, confirm:\n  - ' + open.join('\n  - '))
