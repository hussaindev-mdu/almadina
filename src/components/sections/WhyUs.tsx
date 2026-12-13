import { site } from '../../config/site'
import { useLocale } from '../../i18n'
import { Icon, type IconName } from '../ui/Icon'

const icons: IconName[] = ['clock', 'bolt', 'wrench', 'grid']

export function WhyUs() {
  const { t, locale } = useLocale()
  const { claims } = site
  /*
   * PLACEHOLDER slots: warranty, years of experience, certifications, pricing.
   * They render only once set in src/config/site.ts → claims. Never invent them.
   */
  const extra = [
    claims.warranty?.[locale],
    claims.yearsExperience != null ? String(claims.yearsExperience) : null,
    claims.certifications?.[locale],
    claims.pricing?.[locale],
  ].filter(Boolean) as string[]

  return (
    <section id="why" className="section border-t border-hairline" aria-labelledby="why-title">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h2 id="why-title" className="t-display-lg max-w-[16ch] text-ink lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
            {t.why.title}
          </h2>
        </div>
        <ul className="divide-y divide-hairline border-y border-hairline">
          {t.why.items.map((item, i) => (
            <li key={item.title} className="flex gap-5 py-7">
              <span className="icon-tile shrink-0">
                <Icon name={icons[i]} />
              </span>
              <div>
                <h3 className="t-card-title text-ink">{item.title}</h3>
                <p className="mt-1.5 max-w-[52ch] text-ink-muted">{item.text}</p>
              </div>
            </li>
          ))}
          {extra.map((text) => (
            <li key={text} className="flex gap-5 py-7">
              <span className="icon-tile shrink-0"><Icon name="check" /></span>
              <p className="t-card-title self-center text-ink">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
