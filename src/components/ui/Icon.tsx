import type { ReactElement, SVGProps } from 'react'

/**
 * One authored line-icon set: 24px grid, 1.5 stroke, round caps.
 * The WhatsApp glyph is the official mark (from simple-icons), filled.
 */
export type IconName =
  | 'ac' | 'fridge' | 'washer' | 'oven' | 'vacuum'
  | 'phone' | 'whatsapp' | 'arrow' | 'chevron' | 'clock' | 'pin' | 'check'
  | 'wrench' | 'home' | 'search' | 'menu' | 'close' | 'globe' | 'bolt' | 'user' | 'grid'

const paths: Record<Exclude<IconName, 'whatsapp'>, ReactElement> = {
  ac: (
    <>
      <rect x="2.75" y="4.75" width="18.5" height="8.5" rx="2" />
      <path d="M5.5 10.25h13" />
      <path d="M17.75 7.5h.5" />
      <path d="M7 16c-.6.9-.6 1.6 0 2.5M12 16c-.6.9-.6 1.6 0 2.5.6.9.6 1.6 0 2.5M17 16c-.6.9-.6 1.6 0 2.5" />
    </>
  ),
  fridge: (
    <>
      <rect x="5.75" y="2.75" width="12.5" height="18.5" rx="2" />
      <path d="M5.75 9.25h12.5M8.75 5.75v1.5M8.75 12.25v3" />
      <path d="M8 21.25v.5M16 21.25v.5" />
    </>
  ),
  washer: (
    <>
      <rect x="3.75" y="2.75" width="16.5" height="18.5" rx="2" />
      <path d="M3.75 6.75h16.5" />
      <circle cx="12" cy="14" r="4.25" />
      <path d="M9.6 14.6c1-.9 1.9.9 2.9 0s1.6-.6 1.9-.2" />
      <path d="M6.75 4.75h.5M9.25 4.75h.5" />
    </>
  ),
  oven: (
    <>
      <rect x="2.75" y="3.75" width="18.5" height="16.5" rx="2" />
      <path d="M2.75 7.75h18.5" />
      <rect x="6.25" y="10.75" width="11.5" height="6.5" rx="1" />
      <path d="M6.25 5.75h.5M9.25 5.75h.5M14.75 5.75h3" />
    </>
  ),
  vacuum: (
    <>
      <path d="M15.5 2.75 11 15.25" />
      <path d="M14.5 2.75h2.75" />
      <path d="M6.75 15.25h7.5a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-7.5a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2Z" />
      <path d="M7.75 20.25v1M13.25 20.25v1" />
    </>
  ),
  phone: (
    <path d="M5.25 3.75h3.1l1.9 4.75-2.4 1.45a11.25 11.25 0 0 0 6.2 6.2l1.45-2.4 4.75 1.9v3.1a1.75 1.75 0 0 1-1.75 1.75C10.7 20.5 3.5 13.3 3.5 5.5a1.75 1.75 0 0 1 1.75-1.75Z" />
  ),
  arrow: <path d="M4.75 12h14.5M13.75 6.5 19.25 12l-5.5 5.5" />,
  chevron: <path d="m6.75 9.5 5.25 5.25 5.25-5.25" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21.25s6.25-5.6 6.25-11a6.25 6.25 0 1 0-12.5 0c0 5.4 6.25 11 6.25 11Z" />
      <circle cx="12" cy="10.25" r="2.25" />
    </>
  ),
  check: <path d="m5.75 12.5 4 4 8.5-9" />,
  wrench: (
    <path d="M14.6 4.1a4.75 4.75 0 0 0-5.2 6.3l-5.3 5.3a1.9 1.9 0 0 0 2.7 2.7l5.3-5.3a4.75 4.75 0 0 0 6.3-5.2l-2.6 2.6-2.4-.4-.4-2.4 2.6-2.6Z" />
  ),
  home: (
    <>
      <path d="M3.75 10.5 12 3.75l8.25 6.75" />
      <path d="M5.75 9v11.25h12.5V9" />
      <path d="M10 20.25v-5.5h4v5.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.75" cy="10.75" r="6" />
      <path d="m15.25 15.25 5 5" />
    </>
  ),
  menu: <path d="M3.75 7.25h16.5M3.75 12h16.5M3.75 16.75h16.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M3.75 12h16.5M12 3.75c2.3 2.4 3.4 5.2 3.4 8.25S14.3 17.85 12 20.25C9.7 17.85 8.6 15.05 8.6 12S9.7 6.15 12 3.75Z" />
    </>
  ),
  bolt: <path d="M13 2.75 5.75 13.25H12l-1 8 7.25-10.5H12l1-8Z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="3.75" />
      <path d="M4.75 20.25c.8-3.6 3.7-5.75 7.25-5.75s6.45 2.15 7.25 5.75" />
    </>
  ),
  grid: (
    <>
      <rect x="3.75" y="3.75" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.75" y="3.75" width="6.5" height="6.5" rx="1.5" />
      <rect x="3.75" y="13.75" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.75" y="13.75" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
}

const WHATSAPP =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName
  size?: number
}

export function Icon({ name, size = 24, className, ...rest }: IconProps) {
  if (name === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false" className={className} {...rest}>
        <path d={WHATSAPP} />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}
