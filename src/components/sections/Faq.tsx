import { Head } from 'vite-react-ssg'
import { useLocale } from '../../i18n'
import { Accordion, AccordionItem } from '../ui/Accordion'
import { SectionHeader } from '../ui/SectionHeader'

/*
 * PLACEHOLDER: answers are written neutrally. Where a business fact is needed
 * (response time, brands, payment methods), confirm it with the client and update
 * faq.items in src/i18n/*.json. The FAQPage JSON-LD below follows automatically.
 */
export function Faq() {
  const { t } = useLocale()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  return (
    <section id="faq" className="section border-t border-hairline" aria-labelledby="faq-title">
      <Head>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
        <SectionHeader id="faq-title" title={t.faq.title} className="mb-0 md:mb-0" />
        <Accordion defaultOpen={['faq-0']}>
          {t.faq.items.map((f, i) => (
            <AccordionItem key={f.q} id={`faq-${i}`} question={f.q}>
              {f.a}
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
