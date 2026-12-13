/**
 * Tiny shared store: is the hero's own Call/WhatsApp pair on screen?
 * The hero writes it from its scroll loop; the sticky mobile bar reads it.
 */
type Listener = (visible: boolean) => void
let visible = false
const listeners = new Set<Listener>()

export const heroCtaStore = {
  get: () => visible,
  set(v: boolean) {
    if (v === visible) return
    visible = v
    listeners.forEach((l) => l(v))
  },
  subscribe(l: Listener) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}
