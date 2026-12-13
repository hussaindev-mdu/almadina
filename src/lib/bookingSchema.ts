import { z } from 'zod'
import type { Dict } from '../i18n'
import { applianceIds, timeIds, toSaudiMobile } from './booking'

/** Loaded on demand (first validation), so zod stays out of the initial bundle. */
export function bookingSchema(t: Dict) {
  const e = t.contact.form.errors
  return z.object({
    name: z.string().trim().min(2, e.name).max(60, e.name),
    phone: z
      .string()
      .trim()
      .refine((v) => toSaudiMobile(v) !== null, e.phone)
      .transform((v) => toSaudiMobile(v)!),
    district: z.string().trim().min(2, e.district).max(60, e.district),
    appliance: z.enum(applianceIds, { error: e.appliance }),
    problem: z.string().trim().min(4, e.problem).max(500, e.problem),
    time: z.enum(timeIds, { error: e.time }),
  })
}

export type BookingInput = z.input<ReturnType<typeof bookingSchema>>
export type Booking = z.output<ReturnType<typeof bookingSchema>>

