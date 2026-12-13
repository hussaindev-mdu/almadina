import type { Dict } from '../i18n'

export type ApplianceId = (typeof applianceIds)[number]
export type TimeId = (typeof timeIds)[number]
/** Raw form values (what the inputs hold). */
export interface BookingInput {
  name: string
  phone: string
  district: string
  appliance: ApplianceId | ''
  problem: string
  time: TimeId | ''
}
/** Validated values (phone normalised to 05XXXXXXXX). */
export interface Booking {
  name: string
  phone: string
  district: string
  appliance: ApplianceId
  problem: string
  time: TimeId
}

/** Convert Arabic-Indic (٠-٩) and Persian/Urdu (۰-۹) digits to 0-9, drop spaces and dashes. */
export function normalizeDigits(input: string) {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-().]/g, '')
}

/** Accepts 05XXXXXXXX, +9665XXXXXXXX or 009665XXXXXXXX; returns 05XXXXXXXX or null. */
export function toSaudiMobile(input: string): string | null {
  let v = normalizeDigits(input)
  if (v.startsWith('+966')) v = '0' + v.slice(4)
  else if (v.startsWith('00966')) v = '0' + v.slice(5)
  else if (v.startsWith('966') && v.length === 12) v = '0' + v.slice(3)
  return /^05\d{8}$/.test(v) ? v : null
}

export const applianceIds = ['ac', 'fridge', 'washer', 'oven', 'vacuum'] as const
export const timeIds = ['asap', 'morning', 'afternoon', 'evening', 'night'] as const

/** WhatsApp message in the page's language. */
export function formatBooking(b: Booking, t: Dict) {
  const f = t.contact.form
  const m = f.message
  return [
    m.intro,
    '',
    `${m.name}: ${b.name}`,
    `${m.phone}: ${b.phone}`,
    `${m.district}: ${b.district}`,
    `${m.appliance}: ${t.services.items[b.appliance].title}`,
    `${m.problem}: ${b.problem}`,
    `${m.time}: ${f.times[b.time]}`,
  ].join('\n')
}
