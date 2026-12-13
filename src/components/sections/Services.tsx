import frames from '../../config/frames.json'
import { site, whatsappLink, type ServiceId } from '../../config/site'
import { fmt, useLocale } from '../../i18n'
import { asset } from '../../lib/asset'
import { cn } from '../../lib/cn'
import { Icon, type IconName } from '../ui/Icon'
import { SectionHeader } from '../ui/SectionHeader'

/**
 * Services bento. Structure adapted from 21st.dev "Services Bento Grid"
 * (https://21st.dev/@d2studio/components/bento-04), restyled to DESIGN.md.
 * AC is first and largest: two columns × two rows on desktop.
 */
export function Services({ lead = false }: { lead?: boolean }) {
  const Card = lead ? 'h2' : 'h3'
  const { t, locale } = useLocale()
  const book = (id: ServiceId) => {
    const name = site.services.find((s) => s.id === id)!.name[locale]
    return whatsappLink(fmt(t.services.waMessage, { service: name }))
  }
  const midFrame = String(Math.round(frames.count * 0.62)).padStart(4, '0')
  const others: ServiceId[] = ['fridge', 'washer', 'oven', 'vacuum']
  const ac = t.services.items.ac

  return (
    <section id="services" className={`section frost-top ${lead ? 'section-lead' : ''}`} aria-labelledby="services-title">
      <div className="container-x">
        <SectionHeader id="services-title" lead={lead} title={t.services.title} intro={t.services.intro} />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          {/* AC: the hero product of the business */}
          <article className="card card-hover group relative flex flex-col overflow-hidden md:col-span-2 lg:row-span-2">
            <div className="relative aspect-[16/8] overflow-hidden border-b border-hairline">
              <img
                src={asset(`frames/mobile/frame-${midFrame}.webp`)}
                alt=""
                width={frames.mobile.width}
                height={frames.mobile.height}
                loading={lead ? 'eager' : 'lazy'}
                fetchPriority={lead ? 'high' : undefined}
                decoding="async"
                className="h-full w-full scale-[1.06] object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.09]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-surface-1 via-transparent to-transparent" />
            </div>
            <div className="flex flex-1 flex-col p-6 md:p-8">
              <span className="icon-tile mb-5"><Icon name="ac" /></span>
              <Card className="t-headline text-ink">{ac.title}</Card>
              <p className="measure mt-2 text-ink-muted">{ac.desc}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {ac.chips.map((c) => (
                  <li key={c} className="t-body-sm rounded-full border border-hairline-strong px-3 py-1 text-ink-muted">
                    {c}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <a href={book('ac')} target="_blank" rel="noopener" className="btn btn-wa">
                  <Icon name="whatsapp" size={20} className="wa-glyph" />
                  {t.services.book}
                </a>
              </div>
            </div>
          </article>

          {others.map((id) => {
            const item = t.services.items[id]
            const svc = site.services.find((s) => s.id === id)!
            return (
              <article key={id} className={cn('card card-hover flex flex-col p-6')}>
                <span className="icon-tile mb-5"><Icon name={svc.icon as IconName} /></span>
                <Card className="t-card-title text-ink">{item.title}</Card>
                <p className="t-body-sm mt-2 text-ink-muted">{item.desc}</p>
                <div className="mt-auto pt-6">
                  <a
                    href={book(id)}
                    target="_blank"
                    rel="noopener"
                    className="book-link inline-flex min-h-11 items-center gap-2 font-medium text-ice-soft"
                    aria-label={`${t.services.book}: ${item.title}`}
                  >
                    <Icon name="whatsapp" size={18} className="text-whatsapp" />
                    <span className="link-ice">{t.services.book}</span>
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
