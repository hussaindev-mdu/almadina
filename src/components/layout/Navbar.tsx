import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { routePath } from '../../config/routes'
import { site } from '../../config/site'
import { useLocale } from '../../i18n'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { LogoMark } from '../ui/Logo'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Navbar() {
  const { t, locale } = useLocale()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  const links = [
    { to: routePath(locale, 'services'), label: t.nav.services },
    { to: routePath(locale, 'how'), label: t.nav.how },
    { to: routePath(locale, 'about'), label: t.nav.about },
    { to: routePath(locale, 'contact'), label: t.nav.contact },
  ]

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  // Full-screen mobile menu: lock scroll, close on Escape, move focus in and back.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      menuBtn.current?.focus()
    }
  }, [open])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300',
        solid || open ? 'border-hairline bg-canvas/95' : 'border-transparent bg-transparent',
      )}
    >
      <a href="#main" className="skip-link">
        {t.nav.skip}
      </a>
      <div className="container-edge flex h-[var(--nav-h)] items-center gap-4">
        <Link to={routePath(locale, 'home')} className="flex min-w-0 items-center gap-3" aria-label={t.nav.home}>
          <LogoMark size={40} />
          <span className="nav-brand truncate font-semibold text-ink">{site.shortName[locale]}</span>
        </Link>

        <nav aria-label={t.nav.services} className="ms-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    cn('nav-link rounded-md px-3 py-2 text-[0.95rem] transition-colors hover:text-ink', isActive ? 'text-ink' : 'text-ink-muted')
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <LanguageSwitcher className="ms-auto hidden md:block lg:ms-2" />

        <a href={site.phone.tel} className="btn btn-call hidden min-h-11 px-4 text-[0.95rem] md:inline-flex">
          <Icon name="phone" size={18} />
          {t.nav.call}
        </a>

        <button
          ref={menuBtn}
          type="button"
          className="ms-auto inline-grid h-11 w-11 place-items-center rounded-[10px] border border-hairline-strong text-ink md:ms-0 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.nav.close : t.nav.menu}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </div>

      <div
        id="mobile-menu"
        ref={panel}
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[var(--nav-h)] z-40 overflow-y-auto bg-canvas lg:hidden"
      >
        <div className="container-x flex min-h-full flex-col gap-8 py-8">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.to} className="border-b border-hairline">
                <NavLink to={l.to} onClick={() => setOpen(false)} className="t-headline flex min-h-16 items-center justify-between text-ink aria-[current=page]:text-ice-soft">
                  {l.label}
                  <Icon name="arrow" size={20} className="flip-rtl text-ink-subtle" />
                </NavLink>
              </li>
            ))}
          </ul>
          <LanguageSwitcher full className="md:hidden" />
          <div className="mt-auto grid gap-3">
            <a href={site.phone.tel} className="btn btn-lg btn-call w-full">
              <Icon name="phone" size={20} />
              {t.nav.call} · <span dir="ltr">{site.phone.display}</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
