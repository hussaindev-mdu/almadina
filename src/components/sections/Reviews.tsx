import { site } from '../../config/site'
import { fmt, useLocale } from '../../i18n'
import { TestimonialSlider } from '../ui/TestimonialSlider'
import { SectionHeader } from '../ui/SectionHeader'

/**
 * PLACEHOLDER reviews (src/config/site.ts → reviews) must be replaced with real
 * customer reviews before launch. While `placeholder: true` they carry a visible
 * "Example review" label. No ratings are shown.
 */
export function Reviews() {
  const { t, locale, dir } = useLocale()
  const items = site.reviews.map((r) => ({
    quote: r.quote[locale],
    author: r.author[locale],
    service: t.services.items[r.service as keyof typeof t.services.items].title,
    example: r.placeholder ? t.reviews.example : undefined,
  }))
  return (
    <section id="reviews" className="section border-t border-hairline" aria-labelledby="reviews-title">
      <div className="container-x">
        <SectionHeader id="reviews-title" title={t.reviews.title} />
        <div className="max-w-4xl">
          <TestimonialSlider
            items={items}
            rtl={dir === 'rtl'}
            labels={{ prev: t.reviews.prev, next: t.reviews.next, goTo: (n) => fmt(t.reviews.goTo, { n }) }}
          />
        </div>
      </div>
    </section>
  )
}
