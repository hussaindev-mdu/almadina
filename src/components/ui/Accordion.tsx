/**
 * Adapted from 21st.dev "Accordion" by alwkala (https://21st.dev/@alwkala/components/accordion):
 * context-driven single/multi open state, logical properties for RTL parity.
 * Changed: content always stays in the HTML (FAQ text is pre-rendered for SEO and
 * FAQPage JSON-LD), height animates on grid rows, aria-controls/region wiring, project tokens.
 */
import { createContext, useContext, useId, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { cn } from '../../lib/cn'

interface Ctx {
  open: string[]
  toggle: (id: string) => void
}
const AccordionContext = createContext<Ctx | null>(null)
const useAcc = () => {
  const c = useContext(AccordionContext)
  if (!c) throw new Error('Accordion parts must be inside <Accordion>')
  return c
}

export function Accordion({ multiple = false, defaultOpen = [], children, className }: { multiple?: boolean; defaultOpen?: string[]; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState<string[]>(defaultOpen)
  const toggle = (id: string) =>
    setOpen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : multiple ? [...prev, id] : [id]))
  return (
    <AccordionContext.Provider value={{ open, toggle }}>
      <div className={cn('border-t border-hairline', className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

export function AccordionItem({ id, question, children }: { id: string; question: ReactNode; children: ReactNode }) {
  const { open, toggle } = useAcc()
  const isOpen = open.includes(id)
  const uid = useId()
  const btnId = `${uid}-trigger`
  const panelId = `${uid}-panel`
  return (
    <div className={cn('acc-item border-b border-hairline', isOpen && 'is-open')}>
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => toggle(id)}
          className="acc-trigger flex w-full items-center justify-between gap-6 py-6 text-start text-ink transition-colors hover:text-ice-soft"
        >
          <span className="t-card-title">{question}</span>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hairline-strong text-ink-muted">
            <Icon name="chevron" size={18} className="acc-chevron" />
          </span>
        </button>
      </h3>
      <div id={panelId} role="region" aria-labelledby={btnId} className="acc-panel" inert={!isOpen || undefined}>
        <div className="overflow-hidden">
          <p className="measure pb-7 text-ink-muted">{children}</p>
        </div>
      </div>
    </div>
  )
}
