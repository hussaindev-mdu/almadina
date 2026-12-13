import { locales } from '../../config/site'
import { routePath } from '../../config/routes'
import { usePage } from '../../lib/page'
import { languageNames, useLocale } from '../../i18n'
import { cn } from '../../lib/cn'

const labels = { ar: 'عربي', en: 'EN', ur: 'اردو' } as const

export function LanguageSwitcher({ className, full = false }: { className?: string; full?: boolean }) {
  const { locale, t } = useLocale()
  const page = usePage()
  return (
    <nav aria-label={t.nav.language} className={cn('lang-switch', className)}>
      <ul className="flex items-center rounded-[10px] border border-hairline-strong bg-surface-1/70 p-1">
        {locales.map((l) => {
          const active = l === locale
          return (
            <li key={l}>
              <a
                href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${routePath(l, page)}`}
                hrefLang={l}
                lang={l}
                aria-current={active ? 'page' : undefined}
                title={languageNames[l].native}
                className={cn(
                  'lang-option inline-flex min-h-9 min-w-11 items-center justify-center rounded-[7px] px-2.5 text-[0.9rem] font-medium transition-colors duration-200',
                  active ? 'bg-surface-3 text-ink' : 'text-ink-subtle hover:text-ink',
                )}
              >
                {full ? languageNames[l].native : labels[l]}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
