import { site, whatsappLink } from '../../config/site'
import { useLocale } from '../../i18n'
import { asset } from '../../lib/asset'
import { Icon } from '../ui/Icon'
import { Breadcrumb } from '../ui/Breadcrumb'

export function AboutNasir({ lead = false }: { lead?: boolean }) {
  const { t, locale } = useLocale()
  const H = lead ? 'h1' : 'h2'
  return (
    <section id="about" className={`section ${lead ? 'section-lead' : 'border-t border-hairline'}`} aria-labelledby="about-title">
      <div className="container-x grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
        <figure className="relative order-2 mx-auto w-full max-w-[26rem] md:order-1 md:mx-0">
          {__HAS_NASIR_PHOTO__ ? (
            <img
              src={asset('nasir.jpg')}
              alt={t.about.photoAlt}
              width={800}
              height={1000}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full rounded-[20px] border border-hairline object-cover"
            />
          ) : (
            // Placeholder until public/nasir.jpg exists (rebuild after adding it).
            <div className="nasir-placeholder relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[20px] border border-hairline">
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="grid h-24 w-24 place-items-center rounded-full border border-hairline-strong bg-surface-2 text-ice-soft">
                  <Icon name="user" size={44} />
                </span>
                <span className="t-body-sm text-ink-subtle">{t.about.photoPending}</span>
              </div>
            </div>
          )}
          <figcaption className="sr-only">{site.technician[locale]}</figcaption>
        </figure>

        <div className="order-1 md:order-2">
          {lead && <Breadcrumb page="about" />}
          <H id="about-title" className="t-display-lg text-ink">
            {t.about.title}
          </H>
          <p className="t-label mt-4 text-ice-soft">{t.about.role}</p>
          {/* PLACEHOLDER: bio to be confirmed with the client (edit about.bio in src/i18n/*.json). */}
          <div className="t-body-lg measure mt-6 space-y-4 text-ink-muted">
            {t.about.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <a href={whatsappLink(t.hero.waMessage)} target="_blank" rel="noopener" className="btn btn-wa mt-8">
            <Icon name="whatsapp" size={20} className="wa-glyph" />
            {t.about.cta}
          </a>
        </div>
      </div>
    </section>
  )
}
