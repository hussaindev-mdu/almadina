import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { usePage } from '../../lib/page'
import { Breadcrumb } from './Breadcrumb'

/** Section heading. With `lead`, it opens a sub-page: breadcrumb + h1. */
export function SectionHeader({ id, title, intro, lead, className, children }: { id: string; title: string; intro?: string; lead?: boolean; className?: string; children?: ReactNode }) {
  const page = usePage()
  const H = lead ? 'h1' : 'h2'
  return (
    <div className={cn('mb-12 md:mb-16', className)}>
      {lead && page !== 'home' && <Breadcrumb page={page} />}
      <H id={id} className="t-display-lg max-w-[22ch] text-ink">
        {title}
      </H>
      {intro && <p className="t-body-lg measure mt-4 text-ink-muted">{intro}</p>}
      {children}
    </div>
  )
}
