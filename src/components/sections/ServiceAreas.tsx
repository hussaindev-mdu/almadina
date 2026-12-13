import { site } from '../../config/site'
import { useLocale } from '../../i18n'
import { Icon } from '../ui/Icon'
import { SectionHeader } from '../ui/SectionHeader'

export function ServiceAreas({ lead = false }: { lead?: boolean }) {
  const { t, locale } = useLocale()
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent('Jeddah, Saudi Arabia')}&hl=${locale}&z=11&output=embed`
  return (
    <section id="areas" className={`section ${lead ? 'section-lead' : 'border-t border-hairline'}`} aria-labelledby="areas-title">
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <SectionHeader id="areas-title" lead={lead} title={t.areas.title} intro={t.areas.intro} className="mb-8 md:mb-10" />
          {/* PLACEHOLDER district list: confirm with the client (src/config/site.ts → districts). */}
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-2">
            {site.districts.map((d) => (
              <li key={d.en} className="flex min-h-11 items-center gap-2.5 border-b border-hairline text-ink-muted">
                <Icon name="pin" size={18} className="shrink-0 text-ice" />
                <span>{d[locale]}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="map-frame relative min-h-[22rem] overflow-hidden rounded-[20px] border border-hairline bg-surface-1 lg:min-h-full">
          <iframe
            title={t.areas.mapTitle}
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>
    </section>
  )
}
