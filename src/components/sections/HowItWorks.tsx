import { useLocale } from '../../i18n'
import { Icon, type IconName } from '../ui/Icon'
import { SectionHeader } from '../ui/SectionHeader'

const icons: IconName[] = ['whatsapp', 'home', 'search', 'check']

/** Four steps on a rail. The numbers carry the sequence, so they stay. */
export function HowItWorks({ lead = false }: { lead?: boolean }) {
  const Step = lead ? 'h2' : 'h3'
  const { t, locale } = useLocale()
  const num = (n: number) => n.toLocaleString(locale === 'en' ? 'en' : 'ar-SA-u-nu-latn')
  return (
    <section id="how" className={`section ${lead ? 'section-lead' : 'border-t border-hairline'}`} aria-labelledby="how-title">
      <div className="container-x">
        <SectionHeader id="how-title" lead={lead} title={t.how.title} intro={t.how.intro} />
        <ol className="steps grid gap-0 md:grid-cols-2 md:gap-x-10 md:gap-y-12 lg:grid-cols-4 lg:gap-6">
          {t.how.steps.map((s, i) => (
            <li key={s.title} className="step relative flex gap-5 pb-10 last:pb-0 md:block md:pb-0">
              <div className="step-node relative z-10 flex shrink-0 items-center gap-3 md:mb-6">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-ice/40 bg-surface-1 font-semibold text-ice-soft" style={{ fontFamily: 'var(--font-sans)' }}>
                  {num(i + 1)}
                </span>
                <Icon name={icons[i]} size={22} className={i === 0 ? 'hidden text-whatsapp md:block' : 'hidden text-ice md:block'} />
              </div>
              <div>
                <Step className="t-card-title text-ink">{s.title}</Step>
                <p className="t-body-sm mt-2 max-w-[34ch] text-ink-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
