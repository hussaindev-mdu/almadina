import { useEffect, useState } from 'react'
import { site, whatsappLink } from '../../config/site'
import { useLocale } from '../../i18n'
import { heroCtaStore } from '../../lib/heroState'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'

/**
 * Mobile only (<768px): two equal buttons fixed to the bottom.
 * Hidden while the hero's own Call / WhatsApp buttons are on screen.
 * The body reserves its height (see .has-action-bar in CSS) so it never covers content.
 */
export function StickyActionBar({ initialHidden }: { initialHidden: boolean }) {
  const { t } = useLocale()
  const [heroVisible, setHeroVisible] = useState(initialHidden)

  useEffect(() => {
    if (!initialHidden) heroCtaStore.set(false)
    setHeroVisible(heroCtaStore.get())
    const off = heroCtaStore.subscribe(setHeroVisible)
    return () => {
      off()
    }
  }, [initialHidden])

  const hidden = heroVisible
  return (
    <div
      className={cn('action-bar md:hidden', hidden && 'is-hidden')}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <a href={site.phone.tel} className="btn btn-call w-full" aria-label={`${t.cta.call} ${site.phone.display}`}>
          <Icon name="phone" size={20} />
          {t.cta.call}
        </a>
        <a href={whatsappLink(t.hero.waMessage)} target="_blank" rel="noopener" className="btn btn-wa w-full">
          <Icon name="whatsapp" size={20} className="wa-glyph" />
          {t.cta.whatsapp}
        </a>
      </div>
    </div>
  )
}
