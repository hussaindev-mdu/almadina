#!/usr/bin/env node
/**
 * make-icons: favicons + Open Graph image.
 *  - favicons from /public/logo.png (fallback mark until the logo exists)
 *  - /public/og-image.jpg (1200×630): the final hero frame with the logo and the name
 * Run automatically at the end of `npm run prepare-frames`, or alone with `npm run make-icons`.
 */
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = path.join(root, 'public')

async function readFramesConfig() {
  try {
    return JSON.parse(await fs.readFile(path.join(root, 'src/config/frames.json'), 'utf8'))
  } catch {
    return { count: 0, background: '#06101f' }
  }
}

const fallbackMark = (bg) => Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="${bg}"/>
  <g fill="none" stroke="#38BDF8" stroke-width="26" stroke-linecap="round">
    <path d="M256 104v304M124 180l264 152M124 332l264-152"/>
    <path d="M220 128l36 30 36-30M220 384l36-30 36 30" />
  </g>
  <circle cx="256" cy="256" r="30" fill="#F7941D"/>
</svg>`)

export async function makeIcons() {
  const { count, background } = await readFramesConfig()
  const logoPath = path.join(pub, 'logo.png')
  const hasLogo = existsSync(logoPath)
  // Small sizes use a square crop of the emblem (no wordmark); regenerate it from the logo.
  const markPath = path.join(pub, 'logo-mark.png')
  if (hasLogo) {
    const m = await sharp(logoPath).metadata()
    const side = Math.round(Math.min(m.width, m.height) * 0.69)
    await sharp(logoPath)
      .extract({ left: Math.round((m.width - side) / 2) - 0, top: Math.round(m.height * 0.055), width: side, height: side })
      .png()
      .toFile(markPath)
  }

  // ---- Favicons ---------------------------------------------------------
  const squareLogo = async (size, pad = 0.08, bg = null) => {
    const inner = Math.round(size * (1 - pad * 2))
    const logo = await sharp(markPath).resize(inner, inner, { fit: 'cover' }).png().toBuffer()
    return sharp({ create: { width: size, height: size, channels: 4, background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: logo, gravity: 'center' }])
      .png()
  }
  if (hasLogo) {
    await (await squareLogo(32, 0)).toFile(path.join(pub, 'favicon-32.png'))
    await (await squareLogo(180, 0.1, background)).toFile(path.join(pub, 'apple-touch-icon.png'))
    await (await squareLogo(192, 0.1, background)).toFile(path.join(pub, 'icon-192.png'))
    await (await squareLogo(512, 0.1, background)).toFile(path.join(pub, 'icon-512.png'))
  } else {
    const svg = fallbackMark(background)
    for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
      await sharp(svg).resize(size, size).png().toFile(path.join(pub, name))
    }
    console.warn('• public/logo.png not found: wrote fallback favicons. Add the logo and run `npm run make-icons`.')
  }

  // ---- Open Graph image ---------------------------------------------------
  const W = 1200, H = 630
  const lastFrame = count ? path.join(pub, 'frames/desktop', `frame-${String(count).padStart(4, '0')}.webp`) : null
  const base = lastFrame && existsSync(lastFrame)
    ? sharp(lastFrame).resize(W, H, { fit: 'cover', position: 'centre' })
    : sharp({ create: { width: W, height: H, channels: 3, background } })

  const shade = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stop-color="${background}" stop-opacity="0"/>
      <stop offset="1" stop-color="${background}" stop-opacity="0.94"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#b)"/>
  <text x="${hasLogo ? 196 : 64}" y="560" font-family="Helvetica Neue, Arial, sans-serif" font-size="44" font-weight="700" fill="#F3F7FB">Al Madina Refrigeration Jeddah</text>
  <text x="${hasLogo ? 196 : 64}" y="598" font-family="Helvetica Neue, Arial, sans-serif" font-size="24" fill="#7DD3FC">AC · Fridge · Washing machine repair — 24/7 · 058 055 1304</text>
</svg>`)
  const layers = [{ input: shade, top: 0, left: 0 }]
  if (hasLogo) {
    const mask = Buffer.from('<svg width="112" height="112"><rect width="112" height="112" rx="18" fill="#fff"/></svg>')
    const logo = await sharp(markPath).resize(112, 112, { fit: 'cover' }).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
    layers.push({ input: logo, top: 494, left: 64 })
  }
  await base.composite(layers).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(pub, 'og-image.jpg'))
  console.log(`• Wrote favicons and public/og-image.jpg${hasLogo ? '' : ' (without logo)'}`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  makeIcons().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
