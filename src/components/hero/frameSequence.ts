/**
 * Scroll-scrubbed frame sequence renderer.
 *
 * - Frame 1 is fetched first; every other frame streams in afterwards, ordered by
 *   distance from the current scroll position (and re-prioritised as you scroll).
 * - Encoded WebP blobs for every frame stay in memory (a few MB); decoded ImageBitmaps
 *   are kept only in a sliding window around the current frame so GPU memory stays bounded.
 * - Fractional frame index: frame i is drawn, then frame i+1 on top at alpha = fraction,
 *   so the motion is interpolated rather than snapping between frames.
 * - Drawing happens only inside requestAnimationFrame and only when something changed.
 */

export type FrameSet = 'desktop' | 'mobile'

export interface FrameSequenceOptions {
  count: number
  url: (set: FrameSet, index: number) => string
  background: string
  /** Called once the first frame has been painted. */
  onFirstPaint?: () => void
}

const FETCH_CONCURRENCY = 6
const DECODE_CONCURRENCY = 3

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export class FrameSequence {
  private ctx: CanvasRenderingContext2D
  private set: FrameSet
  private blobs = new Map<number, Blob>()
  private bitmaps = new Map<number, ImageBitmap>()
  private fetching = new Set<number>()
  private decoding = new Set<number>()
  private fetchOrder: number[] = []
  private target = 0 // fractional frame index we want
  private progress = 0
  private lastDrawnKey = ''
  private dirty = true
  private raf = 0
  private running = false
  private destroyed = false
  private center = 0
  private firstPainted = false
  private cssW = 0
  private cssH = 0
  private dpr = 1
  private windowRadius: number
  private maxDecoded: number
  private generation = 0

  constructor(private canvas: HTMLCanvasElement, private opts: FrameSequenceOptions) {
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true })
    if (!ctx) throw new Error('2D canvas not available')
    this.ctx = ctx
    this.set = FrameSequence.pickSet()
    this.windowRadius = this.set === 'desktop' ? 14 : 18
    this.maxDecoded = this.set === 'desktop' ? 34 : 44
  }

  static pickSet(): FrameSet {
    return window.innerWidth < 768 ? 'mobile' : 'desktop'
  }

  /** Begin loading: first frame immediately, then the rest progressively. */
  start(initialProgress = 0) {
    this.setProgress(initialProgress)
    const first = Math.round(this.target)
    this.requestFrame(first, true)
    this.rebuildOrder()
    this.pump()
    this.resume()
  }

  /** Scroll progress 0..1 across the pinned range. */
  setProgress(p: number) {
    const clamped = Math.min(1, Math.max(0, p))
    this.progress = clamped
    this.target = clamped * (this.opts.count - 1)
    const c = Math.round(this.target)
    if (Math.abs(c - this.center) >= 3) {
      this.center = c
      this.rebuildOrder()
      this.pump()
    } else {
      this.center = c
    }
    this.dirty = true
  }

  /** Show one frame and never scrub (reduced motion). */
  showStatic(index: number) {
    this.target = index
    this.progress = index / Math.max(1, this.opts.count - 1)
    this.center = index
    this.requestFrame(index, true)
    this.dirty = true
  }

  resize(cssW: number, cssH: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (cssW === this.cssW && cssH === this.cssH && dpr === this.dpr) return
    this.cssW = cssW
    this.cssH = cssH
    this.dpr = dpr
    this.canvas.width = Math.max(1, Math.round(cssW * dpr))
    this.canvas.height = Math.max(1, Math.round(cssH * dpr))

    const nextSet = FrameSequence.pickSet()
    if (nextSet !== this.set) {
      // Crossing the 768px breakpoint: switch to the other frame set.
      this.set = nextSet
      this.generation++
      this.bitmaps.forEach((b) => b.close())
      this.bitmaps.clear()
      this.blobs.clear()
      this.fetching.clear()
      this.decoding.clear()
      this.windowRadius = this.set === 'desktop' ? 14 : 18
      this.maxDecoded = this.set === 'desktop' ? 34 : 44
      this.requestFrame(Math.round(this.target), true)
      this.rebuildOrder()
      this.pump()
    }
    this.lastDrawnKey = ''
    this.dirty = true
  }

  resume() {
    if (this.running || this.destroyed) return
    this.running = true
    const loop = () => {
      if (!this.running) return
      if (this.dirty) this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  pause() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  destroy() {
    this.destroyed = true
    this.pause()
    this.bitmaps.forEach((b) => b.close())
    this.bitmaps.clear()
    this.blobs.clear()
  }

  // ---------------------------------------------------------------- loading

  private rebuildOrder() {
    const n = this.opts.count
    const c = this.center
    const idx: number[] = []
    for (let i = 0; i < n; i++) if (!this.blobs.has(i)) idx.push(i)
    // Nearest first, slight bias forward (people usually scroll down).
    idx.sort((a, b) => {
      const da = a >= c ? a - c : (c - a) * 1.5
      const db = b >= c ? b - c : (c - b) * 1.5
      return da - db
    })
    this.fetchOrder = idx
  }

  private requestFrame(i: number, urgent = false) {
    if (this.blobs.has(i)) {
      this.decode(i)
      return
    }
    if (this.fetching.has(i)) return
    if (urgent) this.fetchBlob(i)
  }

  private pump() {
    while (this.fetching.size < FETCH_CONCURRENCY && this.fetchOrder.length) {
      const i = this.fetchOrder.shift()!
      if (this.blobs.has(i) || this.fetching.has(i)) continue
      this.fetchBlob(i)
    }
    this.syncDecodeWindow()
  }

  private async fetchBlob(i: number) {
    const gen = this.generation
    this.fetching.add(i)
    try {
      const res = await fetch(this.opts.url(this.set, i), { priority: i === Math.round(this.target) ? 'high' : 'low' } as RequestInit)
      if (!res.ok) throw new Error(String(res.status))
      const blob = await res.blob()
      if (gen !== this.generation || this.destroyed) return
      this.blobs.set(i, blob)
    } catch {
      // Network hiccup: put it back at the end of the queue.
      if (gen === this.generation) this.fetchOrder.push(i)
    } finally {
      if (gen === this.generation) this.fetching.delete(i)
    }
    if (gen !== this.generation || this.destroyed) return
    this.pump()
  }

  private syncDecodeWindow() {
    const c = this.center
    const r = this.windowRadius
    const wanted: number[] = []
    for (let d = 0; d <= r; d++) {
      if (c + d < this.opts.count) wanted.push(c + d)
      if (d > 0 && c - d >= 0) wanted.push(c - d)
    }
    for (const i of wanted) {
      if (this.decoding.size >= DECODE_CONCURRENCY) break
      if (!this.bitmaps.has(i) && this.blobs.has(i)) this.decode(i)
    }
    this.evict()
  }

  private async decode(i: number) {
    if (this.bitmaps.has(i) || this.decoding.has(i)) return
    const blob = this.blobs.get(i)
    if (!blob) return
    const gen = this.generation
    this.decoding.add(i)
    try {
      const bmp = await createImageBitmap(blob)
      if (gen !== this.generation || this.destroyed) {
        bmp.close()
        return
      }
      this.bitmaps.set(i, bmp)
      const near = Math.abs(i - this.target) <= 1.5
      if (near || !this.firstPainted) this.dirty = true
    } catch {
      /* corrupt frame: skip it, neighbours will be shown */
    } finally {
      this.decoding.delete(i)
    }
    if (gen === this.generation && !this.destroyed) this.syncDecodeWindow()
  }

  private evict() {
    if (this.bitmaps.size <= this.maxDecoded) return
    const c = this.target
    const keys = [...this.bitmaps.keys()].sort((a, b) => Math.abs(b - c) - Math.abs(a - c))
    while (this.bitmaps.size > this.maxDecoded && keys.length) {
      const k = keys.shift()!
      if (Math.abs(k - c) <= this.windowRadius) break
      this.bitmaps.get(k)?.close()
      this.bitmaps.delete(k)
    }
  }

  /** Closest decoded frame to i (prefers exact). */
  private nearest(i: number): number {
    if (this.bitmaps.has(i)) return i
    for (let d = 1; d < this.opts.count; d++) {
      if (this.bitmaps.has(i - d)) return i - d
      if (this.bitmaps.has(i + d)) return i + d
    }
    return -1
  }

  // ---------------------------------------------------------------- drawing

  private draw() {
    this.dirty = false
    const i0 = Math.floor(this.target)
    const frac = this.target - i0
    const i1 = Math.min(this.opts.count - 1, i0 + 1)
    const base = this.nearest(i0)
    if (base < 0) {
      this.dirty = true // nothing decoded yet; try next frame
      return
    }
    const blend = base === i0 && frac > 0.02 && this.bitmaps.has(i1) ? frac : 0
    const key = `${base}|${blend.toFixed(3)}|${this.canvas.width}x${this.canvas.height}|${this.layoutKey()}`
    if (key === this.lastDrawnKey) return
    this.lastDrawnKey = key

    const bmp = this.bitmaps.get(base)!
    const { width: cw, height: ch } = this.canvas
    const ctx = this.ctx
    ctx.globalAlpha = 1
    ctx.fillStyle = this.opts.background
    ctx.fillRect(0, 0, cw, ch)

    const L = this.layout(bmp.width, bmp.height, cw, ch)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bmp, L.x, L.y, L.w, L.h)
    if (blend > 0) {
      ctx.globalAlpha = blend
      ctx.drawImage(this.bitmaps.get(i1)!, L.x, L.y, L.w, L.h)
      ctx.globalAlpha = 1
    }
    if (L.portrait) this.featherEdges(L, cw, ch)

    if (!this.firstPainted) {
      this.firstPainted = true
      this.opts.onFirstPaint?.()
    }
    // If we drew a stand-in frame, keep trying until the real one arrives.
    if (base !== i0 || (frac > 0.02 && !this.bitmaps.has(i1))) {
      this.requestFrame(i0, true)
      this.dirty = true
    }
  }

  private isPortrait() {
    return this.cssW / Math.max(1, this.cssH) < 0.9
  }

  private layoutKey() {
    // Portrait framing depends on progress (gentle zoom from the AC to the full width).
    return this.isPortrait() ? this.progress.toFixed(3) : 'l'
  }

  /**
   * Landscape: object-fit: cover.
   * Portrait (phones): the frame spans the width in the upper part of the screen, starting
   * slightly zoomed on the assembled AC and easing out to the full width as it explodes,
   * so the overlay text can sit below it. Edges are feathered into the background.
   */
  private layout(iw: number, ih: number, cw: number, ch: number) {
    if (!this.isPortrait()) {
      const s = Math.max(cw / iw, ch / ih)
      const w = iw * s
      const h = ih * s
      return { x: (cw - w) / 2, y: (ch - h) / 2, w, h, portrait: false }
    }
    const t = smoothstep(0.08, 0.6, this.progress)
    const zoom = lerp(1.4, 1.0, t)
    const focusX = lerp(0.68, 0.5, t)
    const w = cw * zoom
    const h = (ih / iw) * w
    let x = cw / 2 - focusX * w
    x = Math.min(0, Math.max(cw - w, x))
    // Starts high (room for the copy below), settles lower as the copy shrinks to one line.
    const y = ch * lerp(PORTRAIT_TOP, 0.26, t)
    return { x, y, w, h, portrait: true }
  }

  private featherEdges(L: { y: number; h: number }, cw: number, _ch: number) {
    const ctx = this.ctx
    const f = Math.round(L.h * 0.16)
    const top = ctx.createLinearGradient(0, L.y, 0, L.y + f)
    top.addColorStop(0, this.opts.background)
    top.addColorStop(1, hexToRgba(this.opts.background, 0))
    ctx.fillStyle = top
    ctx.fillRect(0, L.y - 1, cw, f + 1)
    const bottom = ctx.createLinearGradient(0, L.y + L.h - f * 1.4, 0, L.y + L.h)
    bottom.addColorStop(0, hexToRgba(this.opts.background, 0))
    bottom.addColorStop(1, this.opts.background)
    ctx.fillStyle = bottom
    ctx.fillRect(0, L.y + L.h - f * 1.4, cw, f * 1.4 + 1)
  }
}

/** Where the frame starts on portrait screens, as a fraction of the viewport height. Shared with CSS (poster). */
export const PORTRAIT_TOP = 0.1

function hexToRgba(hex: string, a: number) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}
