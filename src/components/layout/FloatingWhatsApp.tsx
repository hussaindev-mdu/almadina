import { whatsappLink } from '../../config/site'
import { useLocale } from '../../i18n'
import { Icon } from '../ui/Icon'

/** Desktop/tablet (≥768px): round WhatsApp button at the inline end (right in LTR, left in RTL). */
export function FloatingWhatsApp() {
  const { t } = useLocale()
  return (
    <a
      href={whatsappLink(t.hero.waMessage)}
      target="_blank"
      rel="noopener"
      aria-label={t.cta.whatsappAria}
      title={t.cta.whatsappAria}
      className="wa-float fixed bottom-6 end-6 z-40 hidden h-14 w-14 place-items-center rounded-full text-white md:grid"
    >
      <Icon name="whatsapp" size={28} />
    </a>
  )
}
