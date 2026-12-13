/**
 * Adapted from 21st.dev "Testimonial Slider" by kavikatiyar
 * (https://21st.dev/@kavikatiyar/components/testimonial-slider).
 * Kept: direction-aware AnimatePresence slide, prev/next, dot indicators.
 * Changed: no star ratings and no photos (none exist yet; never invented), RTL-aware
 * direction, keyboard arrows, project tokens, shorter tween instead of a spring.
 */
import { useCallback, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, LazyMotion, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { Icon } from './Icon'
import { cn } from '../../lib/cn'

// Animation features load after first paint (async LazyMotion), keeping them out of the initial JS.
const loadFeatures = () => import('./motionFeatures').then((m) => m.default)

export interface Testimonial {
  quote: string
  author: string
  service: string
  example?: string
}

interface Labels {
  prev: string
  next: string
  goTo: (n: number) => string
}

export function TestimonialSlider({ items, labels, rtl }: { items: Testimonial[]; labels: Labels; rtl: boolean }) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const reduce = useReducedMotion()
  const sign = rtl ? -1 : 1

  const go = useCallback(
    (next: number, dir: number) => {
      setDirection(dir)
      setIndex((next + items.length) % items.length)
    },
    [items.length],
  )
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + (rtl ? -1 : 1), rtl ? -1 : 1)
    if (e.key === 'ArrowLeft') go(index + (rtl ? 1 : -1), rtl ? 1 : -1)
  }

  const variants = {
    enter: (d: number) => ({ x: reduce ? 0 : `${d * sign * 8}%`, opacity: 0 }),
    center: { x: '0%', opacity: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } },
    exit: (d: number) => ({ x: reduce ? 0 : `${-d * sign * 8}%`, opacity: 0, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] as const } }),
  }
  const item = items[index]

  return (
    <LazyMotion features={loadFeatures}>
      <div className="relative" role="region" aria-roledescription="carousel" onKeyDown={onKey}>
        <div className="card relative grid min-h-[19rem] overflow-hidden p-7 sm:min-h-[16rem] md:p-12" aria-live="polite">
          <svg aria-hidden="true" viewBox="0 0 48 48" className="mb-6 h-9 w-9 text-ice/70" fill="currentColor">
            <path d="M14 34c-4.4 0-8-3.6-8-8.2C6 17 12 11 20 9l1.4 3.2c-4.6 1.6-7.4 4.8-7.8 8.2 4 .2 7 3.2 7 7 0 3.8-3 6.6-6.6 6.6Zm20 0c-4.4 0-8-3.6-8-8.2C26 17 32 11 40 9l1.4 3.2c-4.6 1.6-7.4 4.8-7.8 8.2 4 .2 7 3.2 7 7 0 3.8-3 6.6-6.6 6.6Z" />
          </svg>
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <m.figure key={index} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" className="flex flex-col">
              <blockquote className="t-headline max-w-[40ch] text-ink" style={{ fontWeight: 500 }}>
                {item.quote}
              </blockquote>
              <figcaption className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-ink-muted">
                <span className="font-medium text-ink">{item.author}</span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ink-subtle" />
                <span>{item.service}</span>
                {item.example && (
                  // PLACEHOLDER marker, visible on purpose until real reviews replace these.
                  <span className="t-label rounded-full border border-hairline-strong px-2.5 py-0.5 text-ink-subtle">{item.example}</span>
                )}
              </figcaption>
            </m.figure>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i, i > index ? 1 : -1)}
                aria-label={labels.goTo(i + 1)}
                aria-current={i === index || undefined}
                className="grid h-11 w-11 place-items-center"
              >
                <span className={cn('block h-1.5 rounded-full transition-all duration-300', i === index ? 'w-6 bg-ice' : 'w-1.5 bg-ink-subtle/60')} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(index - 1, -1)} aria-label={labels.prev} className="slider-btn">
              <Icon name="arrow" size={20} className="rotate-180 rtl:rotate-0" />
            </button>
            <button type="button" onClick={() => go(index + 1, 1)} aria-label={labels.next} className="slider-btn">
              <Icon name="arrow" size={20} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </LazyMotion>
  )
}
