import { useEffect, useRef, useState } from 'react'
import frames from '../../config/frames.json'
import { site, whatsappLink } from '../../config/site'
import { useLocale } from '../../i18n'
import { asset } from '../../lib/asset'
import { heroCtaStore } from '../../lib/heroState'
import { Link } from 'react-router-dom'
import { routePath } from '../../config/routes'
import { Icon } from '../ui/Icon'
import { FrameSequence, type FrameSet } from './frameSequence'

const pad = (n: number) => String(n).padStart(4, '0')
const frameUrl = (set: FrameSet, i: number) => asset(`frames/${set}/frame-${pad(i + 1)}.webp`)

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Overlay ranges (scroll progress 0..1 across the pinned hero). */
const ranges = {
  intro: (p: number) => 1 - smooth(0.27, 0.35, p),
  mid: (p: number) => smooth(0.35, 0.42, p) * (1 - smooth(0.68, 0.75, p)),
  end: (p: number) => smooth(0.75, 0.82, p),
}

export function Hero() {
  const { t, locale, dir } = useLocale()
  const trackRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const midRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const [painted, setPainted] = useState(false)
  const [reduced, setReduced] = useState(false)

  const waHref = whatsappLink(t.hero.waMessage)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const isReduced = mq.matches
    setReduced(isReduced)

    const canvas = canvasRef.current!
    const stage = stageRef.current!
    const track = trackRef.current!
    let seq: FrameSequence
    try {
      seq = new FrameSequence(canvas, {
        count: frames.count,
        url: frameUrl,
        background: frames.background,
        onFirstPaint: () => setPainted(true),
      })
    } catch {
      return // no canvas: the poster image stays
    }

    const applyOverlay = (el: HTMLElement | null, o: number, shift: number) => {
      if (!el) return
      el.style.opacity = o.toFixed(3)
      el.style.transform = `translate3d(0, ${((1 - o) * shift).toFixed(1)}px, 0)`
      const hidden = o < 0.02
      if (el.dataset.hidden !== String(hidden)) {
        el.dataset.hidden = String(hidden)
        el.style.visibility = hidden ? 'hidden' : 'visible'
        el.toggleAttribute('inert', hidden)
      }
    }

    const sizeToStage = () => {
      const r = stage.getBoundingClientRect()
      seq.resize(r.width, r.height)
    }
    sizeToStage()
    const ro = new ResizeObserver(sizeToStage)
    ro.observe(stage)

    if (isReduced) {
      // No scrub: the final exploded frame, still. Text appears with a simple fade (CSS).
      seq.showStatic(frames.count - 1)
      seq.resume()
      applyOverlay(introRef.current, 1, 0)
      applyOverlay(midRef.current, 0, 0)
      applyOverlay(endRef.current, 1, 0)
      const io = new IntersectionObserver(([e]) => heroCtaStore.set(e.isIntersecting), { threshold: 0.35 })
      io.observe(stage)
      return () => {
        io.disconnect()
        ro.disconnect()
        seq.destroy()
      }
    }

    let ticking = false
    const update = () => {
      ticking = false
      const rect = track.getBoundingClientRect()
      const scrollable = rect.height - window.innerHeight
      const p = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0
      seq.setProgress(p)
      const oi = ranges.intro(p)
      applyOverlay(introRef.current, oi, -16)
      applyOverlay(midRef.current, ranges.mid(p), 12)
      applyOverlay(endRef.current, ranges.end(p), 16)
      const inView = rect.bottom > window.innerHeight * 0.25 && rect.top < window.innerHeight
      heroCtaStore.set(inView && oi > 0.35)
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }

    update()
    seq.start(0)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    // Only run the draw loop while the hero is on screen.
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? seq.resume() : seq.pause()), { rootMargin: '200px 0px' })
    io.observe(track)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      io.disconnect()
      ro.disconnect()
      seq.destroy()
      heroCtaStore.set(false)
    }
  }, [])

  const posterIndex = reduced ? frames.count : 1

  return (
    <section ref={trackRef} id="top" className="hero-track relative" aria-labelledby="hero-title">
      <div ref={stageRef} className="hero-stage sticky top-0 h-[100svh] w-full overflow-hidden" style={{ background: frames.background }}>
        {/* Poster: frame 1 in the static HTML so the first paint and LCP never wait for JS. */}
        <picture>
          <source media="(max-width: 767px)" srcSet={asset(`frames/mobile/frame-${pad(posterIndex)}.webp`)} />
          <img
            src={asset(`frames/desktop/frame-${pad(posterIndex)}.webp`)}
            alt=""
            width={frames.desktop.width}
            height={frames.desktop.height}
            fetchPriority="high"
            decoding="async"
            className="hero-poster"
            style={{ opacity: painted ? 0 : 1 }}
          />
        </picture>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t.hero.canvasLabel}
          className="absolute inset-0 h-full w-full"
          style={{ opacity: painted ? 1 : 0 }}
        />

        {/* Legibility: a soft cold scrim on the text side, and a fade into the page at the bottom. */}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="hero-grain pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%]"
          style={{ background: `linear-gradient(to bottom, transparent, ${frames.background})` }}
        />

        {/* 0–35%: assembled AC on the right → copy on the LEFT in every language. */}
        <div className="hero-intro-wrap absolute inset-0" style={{ direction: 'ltr' }}>
          <div className="hero-intro-inner">
            <div ref={introRef} dir={dir} lang={locale} className="hero-intro will-change-transform">
              <p className="t-label mb-4 inline-flex items-center gap-2 text-ice-soft">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ice opacity-50 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-ice" />
                </span>
                {t.hero.label}
              </p>
              <h1 id="hero-title" className="t-display-xl text-ink">
                {t.hero.title}
              </h1>
              <p className="t-body-lg mt-5 max-w-[36ch] text-ink-muted">{t.hero.sub}</p>
              <div className="hero-ctas mt-8 flex gap-3">
                <a href={site.phone.tel} className="btn btn-lg btn-call" aria-label={`${t.hero.call}: ${site.phone.display}`}>
                  <Icon name="phone" size={20} />
                  {t.hero.call}
                </a>
                <a href={waHref} target="_blank" rel="noopener" className="btn btn-lg btn-wa">
                  <Icon name="whatsapp" size={20} className="wa-glyph" />
                  {t.hero.whatsapp}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 35–75%: the AC opens. */}
        <div ref={midRef} className="hero-mid" style={{ opacity: 0, visibility: 'hidden' }} data-hidden="true">
          <p className="t-headline text-ink">{t.hero.mid}</p>
        </div>

        {/* 75–100%: fully exploded. */}
        <div ref={endRef} className="hero-end" style={{ opacity: 0, visibility: 'hidden' }} data-hidden="true">
          <p className="t-headline text-ink">{t.hero.end}</p>
          <Link to={routePath(locale, 'services')} className="link-ice mt-3 inline-flex min-h-11 items-center gap-2 font-medium">
            {t.hero.seeServices}
            <Icon name="arrow" size={18} className="flip-rtl" />
          </Link>
        </div>
      </div>
    </section>
  )
}
