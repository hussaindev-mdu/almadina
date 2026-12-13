import { asset } from '../../lib/asset'
import { cn } from '../../lib/cn'

/** The client logo (public/logo.png). Until it exists, a neutral snowflake mark stands in. */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  if (__HAS_LOGO__) {
    // Square emblem cropped from public/logo.png (the full logo carries a wordmark that is unreadable at this size).
    return (
      <img
        src={asset('logo-mark.png')}
        alt=""
        width={size}
        height={size}
        className={cn('shrink-0 rounded-[10px] border border-hairline-strong object-cover', className)}
      />
    )
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className={cn('shrink-0', className)}>
      <rect width="40" height="40" rx="10" fill="var(--color-surface-2)" stroke="var(--color-hairline-strong)" />
      <g stroke="var(--color-ice)" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M20 9v22M10.5 14.5l19 11M10.5 25.5l19-11" />
        <path d="M17.2 11.2 20 13.4l2.8-2.2M17.2 28.8 20 26.6l2.8 2.2" />
      </g>
      <circle cx="20" cy="20" r="2.6" fill="var(--color-ember)" />
    </svg>
  )
}
