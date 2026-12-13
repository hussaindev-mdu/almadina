#!/usr/bin/env node
/**
 * prepare-frames
 *
 * 1. Reads the hero JPG frames from /public/frames (or, on a re-run, from /source-frames)
 *    in natural numeric order.
 * 2. Keeps every frame when there are fewer than 120, otherwise every second frame.
 * 3. Writes WebP frames:
 *      desktop  → /public/frames/desktop/frame-0001.webp  (1600px wide, quality 82)
 *      mobile   → /public/frames/mobile/frame-0001.webp   (800px wide,  quality 78)
 *    Frames are never upscaled: a 1280px source stays 1280px.
 * 4. Moves the original JPGs to /source-frames (gitignored, never deployed).
 * 5. Samples the background colour of frame 1 and writes it, with the frame count,
 *    to src/config/frames.json and src/styles/frame-tokens.css.
 * 6. Scans the bottom-right corner of every frame for a small sparkle watermark and
 *    lists the affected frames. It does NOT crop, zoom or alter anything.
 */
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const framesDir = path.join(root, 'public/frames')
const sourceDir = path.join(root, 'source-frames')
const outDesktop = path.join(framesDir, 'desktop')
const outMobile = path.join(framesDir, 'mobile')
const configOut = path.join(root, 'src/config/frames.json')
const cssOut = path.join(root, 'src/styles/frame-tokens.css')

const DESKTOP = { width: 1600, quality: 82 }
const MOBILE = { width: 800, quality: 78 }
const STRIDE_THRESHOLD = 120
const isJpg = (f) => /\.(jpe?g)$/i.test(f)
const natural = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

async function listJpgs(dir) {
  if (!existsSync(dir)) return []
  return (await fs.readdir(dir)).filter(isJpg).sort(natural.compare)
}

async function pool(items, limit, fn) {
  let i = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++
      await fn(items[idx], idx)
    }
  })
  await Promise.all(workers)
}

const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

/** Median colour of a few patches along the left edge and top-left of frame 1 (the AC is on the right). */
async function sampleBackground(file) {
  const img = sharp(file)
  const { width, height } = await img.metadata()
  const size = Math.max(4, Math.round(width * 0.02))
  const spots = [
    [0.01, 0.04], [0.01, 0.2], [0.01, 0.4], [0.01, 0.6],
    [0.06, 0.04], [0.15, 0.04], [0.3, 0.03],
  ]
  const samples = []
  for (const [fx, fy] of spots) {
    const { data } = await sharp(file)
      .extract({ left: Math.round(fx * width), top: Math.round(fy * height), width: size, height: size })
      .raw()
      .toBuffer({ resolveWithObject: true })
    for (let p = 0; p < data.length; p += 3) samples.push([data[p], data[p + 1], data[p + 2]])
  }
  const median = (arr) => {
    const s = [...arr].sort((a, b) => a - b)
    return s[Math.floor(s.length / 2)]
  }
  return hex(median(samples.map((s) => s[0])), median(samples.map((s) => s[1])), median(samples.map((s) => s[2])))
}

/**
 * Looks for a small, bright, low-saturation blob (a sparkle / star watermark) in the
 * bottom-right corner. Analyses a 640px-wide copy so results are scale independent.
 */
async function detectWatermark(file) {
  const W = 640
  const { data, info } = await sharp(file).resize({ width: W }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const H = info.height
  const x0 = Math.round(W * 0.84), x1 = W - 2
  const y0 = Math.round(H * 0.72), y1 = H - 2
  const lum = []
  const px = (x, y) => {
    const i = (y * W + x) * 3
    return [data[i], data[i + 1], data[i + 2]]
  }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = px(x, y)
    lum.push(0.2126 * r + 0.7152 * g + 0.0722 * b)
  }
  const base = [...lum].sort((a, b) => a - b)[Math.floor(lum.length / 2)]
  const regionW = x1 - x0, regionH = y1 - y0
  // Mask of bright, low-saturation (grey/white) pixels.
  const mask = new Uint8Array(regionW * regionH)
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = px(x, y)
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const sat = Math.max(r, g, b) - Math.min(r, g, b)
    if (l > base + 35 && sat < 70) mask[(y - y0) * regionW + (x - x0)] = 1
  }
  // Connected components (4-neighbour flood fill); a sparkle is one compact, roughly square blob.
  const seen = new Uint8Array(mask.length)
  let best = null
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue
    const stack = [start]
    seen[start] = 1
    let n = 0, minX = Infinity, maxX = -1, minY = Infinity, maxY = -1
    while (stack.length) {
      const p = stack.pop()
      const x = p % regionW, y = (p / regionW) | 0
      n++
      if (x < minX) minX = x; if (x > maxX) maxX = x
      if (y < minY) minY = y; if (y > maxY) maxY = y
      for (const q of [p - 1, p + 1, p - regionW, p + regionW]) {
        if (q < 0 || q >= mask.length || seen[q] || !mask[q]) continue
        if ((q === p - 1 && x === 0) || (q === p + 1 && x === regionW - 1)) continue
        seen[q] = 1
        stack.push(q)
      }
    }
    const bw = maxX - minX + 1, bh = maxY - minY + 1
    const fill = n / (bw * bh)
    const compact = n >= 12 && bw <= regionW * 0.4 && bh <= regionH * 0.4 && bw / bh < 1.8 && bh / bw < 1.8 && fill > 0.25 && fill < 0.8
    if (compact && (!best || n > best.n)) best = { n, minX, minY, bw, bh }
  }
  if (!best) return null
  const meta = await sharp(file).metadata()
  const scale = meta.width / W
  return {
    x: Math.round((best.minX + x0) * scale),
    y: Math.round((best.minY + y0) * scale),
    w: Math.round(best.bw * scale),
    h: Math.round(best.bh * scale),
    pixels: best.n,
  }
}

async function main() {
  let inputDir = framesDir
  let files = await listJpgs(framesDir)
  let movedAlready = false
  if (files.length === 0) {
    files = await listJpgs(sourceDir)
    inputDir = sourceDir
    movedAlready = true
  }
  if (files.length === 0) {
    console.error('✖ No JPG frames found in public/frames/ or source-frames/. Add the hero frames and run again.')
    process.exit(1)
  }

  const stride = files.length < STRIDE_THRESHOLD ? 1 : 2
  const kept = files.filter((_, i) => i % stride === 0)
  const meta = await sharp(path.join(inputDir, kept[0])).metadata()
  console.log(`• ${files.length} source frames (${meta.width}×${meta.height}) in ${path.relative(root, inputDir)}/`)
  console.log(`• Keeping ${stride === 1 ? 'every frame' : 'every second frame'} → ${kept.length} frames`)
  if (meta.width < DESKTOP.width) {
    console.log(`• Source is ${meta.width}px wide: desktop frames stay at ${meta.width}px (no upscaling).`)
  }

  await fs.rm(outDesktop, { recursive: true, force: true })
  await fs.rm(outMobile, { recursive: true, force: true })
  await fs.mkdir(outDesktop, { recursive: true })
  await fs.mkdir(outMobile, { recursive: true })

  let bytesDesktop = 0, bytesMobile = 0, done = 0
  await pool(kept, 6, async (file, i) => {
    const src = path.join(inputDir, file)
    const name = `frame-${String(i + 1).padStart(4, '0')}.webp`
    const d = await sharp(src).resize({ width: DESKTOP.width, withoutEnlargement: true }).webp({ quality: DESKTOP.quality, effort: 5 }).toFile(path.join(outDesktop, name))
    const m = await sharp(src).resize({ width: MOBILE.width, withoutEnlargement: true }).webp({ quality: MOBILE.quality, effort: 5 }).toFile(path.join(outMobile, name))
    bytesDesktop += d.size
    bytesMobile += m.size
    done++
    if (done % 16 === 0 || done === kept.length) process.stdout.write(`\r• Encoded ${done}/${kept.length}`)
  })
  process.stdout.write('\n')

  const first = path.join(inputDir, kept[0])
  const background = await sampleBackground(first)
  const dMeta = await sharp(path.join(outDesktop, 'frame-0001.webp')).metadata()
  const mMeta = await sharp(path.join(outMobile, 'frame-0001.webp')).metadata()

  // Watermark scan on every kept frame (the frames that ship).
  const flagged = []
  await pool(kept, 6, async (file, i) => {
    const hit = await detectWatermark(path.join(inputDir, file))
    if (hit) flagged.push({ frame: i + 1, source: file, ...hit })
  })
  flagged.sort((a, b) => a.frame - b.frame)

  const config = {
    count: kept.length,
    background,
    desktop: { width: dMeta.width, height: dMeta.height },
    mobile: { width: mMeta.width, height: mMeta.height },
    sourceCount: files.length,
    stride,
    watermark: { flaggedCount: flagged.length, frames: flagged.map((f) => f.frame) },
  }
  await fs.mkdir(path.dirname(configOut), { recursive: true })
  await fs.writeFile(configOut, JSON.stringify(config, null, 2) + '\n')
  await fs.mkdir(path.dirname(cssOut), { recursive: true })
  await fs.writeFile(
    cssOut,
    `/* Generated by scripts/prepare-frames.mjs from frame 1. Do not edit by hand. */\n:root {\n  --canvas: ${background};\n}\n`,
  )

  if (!movedAlready) {
    await fs.mkdir(sourceDir, { recursive: true })
    for (const f of files) await fs.rename(path.join(framesDir, f), path.join(sourceDir, f))
    console.log(`• Moved ${files.length} original JPGs to source-frames/ (gitignored, not deployed)`)
  }

  const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB'
  console.log(`• Desktop: ${kept.length} × ${dMeta.width}×${dMeta.height} webp, ${mb(bytesDesktop)} total`)
  console.log(`• Mobile:  ${kept.length} × ${mMeta.width}×${mMeta.height} webp, ${mb(bytesMobile)} total`)
  console.log(`• Background colour sampled from frame 1: ${background}`)
  console.log(`• Wrote ${path.relative(root, configOut)} and ${path.relative(root, cssOut)}`)

  if (flagged.length) {
    console.log(`\n⚠ Sparkle watermark detected in the bottom-right corner of ${flagged.length} of ${kept.length} frames.`)
    console.log('  Frames were NOT altered. Affected frames (output numbering → source file, box in source pixels):')
    const ranges = []
    for (const f of flagged) {
      const last = ranges[ranges.length - 1]
      if (last && f.frame === last[1] + 1) last[1] = f.frame
      else ranges.push([f.frame, f.frame])
    }
    console.log('  ' + ranges.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', '))
    const sample = flagged[0]
    console.log(`  e.g. frame ${sample.frame} (${sample.source}): x=${sample.x} y=${sample.y} ${sample.w}×${sample.h}px`)
  } else {
    console.log('\n✓ No bottom-right watermark detected.')
  }

  // Refresh the social/OG image and favicons, which use the final frame.
  try {
    const { makeIcons } = await import('./make-icons.mjs')
    await makeIcons()
  } catch (err) {
    console.warn('• Skipped icon/OG generation:', err.message)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
