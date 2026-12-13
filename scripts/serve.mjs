#!/usr/bin/env node
/** Serves dist/ under the same base path as production (default /almadina/), like GitHub Pages. */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const siteSrc = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf8')
const base = process.env.BASE_PATH ?? siteSrc.match(/basePath:\s*'([^']+)'/)[1]
const port = Number(process.env.PORT ?? 4173)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' }

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0])
    if (url === '/' && base !== '/') {
      res.writeHead(302, { Location: base })
      return res.end()
    }
    if (!url.startsWith(base)) {
      res.writeHead(404)
      return res.end('Not found')
    }
    let file = path.join(dist, url.slice(base.length))
    if (!file.startsWith(dist)) return res.writeHead(403).end()
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!url.endsWith('/')) {
        res.writeHead(301, { Location: url + '/' })
        return res.end()
      }
      file = path.join(file, 'index.html')
    }
    if (!fs.existsSync(file)) {
      res.writeHead(404, { 'Content-Type': types['.html'] })
      return fs.createReadStream(path.join(dist, '404.html')).pipe(res)
    }
    const ext = path.extname(file)
    const immutable = /\/assets\/|\/frames\//.test(url)
    res.writeHead(200, { 'Content-Type': types[ext] ?? 'application/octet-stream', 'Cache-Control': immutable ? 'public, max-age=31536000' : 'no-cache' })
    fs.createReadStream(file).pipe(res)
  })
  .listen(port, () => console.log(`Preview: http://localhost:${port}${base}`))
