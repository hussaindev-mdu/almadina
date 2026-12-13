/**
 * Contact + booking form. Layout adapted from 21st.dev "Contact Form" by kevingirelli
 * (https://21st.dev/@kevingirelli/components/contact-form): details column + form card.
 * No backend: submitting opens WhatsApp with the details formatted in the page's language.
 */
import { useMemo, useState } from 'react'
import { useForm, type FieldError, type Resolver } from 'react-hook-form'
import { site, whatsappLink } from '../../config/site'
import { useLocale } from '../../i18n'
import { applianceIds, formatBooking, timeIds, type Booking, type BookingInput } from '../../lib/booking'
import { Icon } from '../ui/Icon'
import { Breadcrumb } from '../ui/Breadcrumb'

function FieldMessage({ id, error }: { id: string; error?: FieldError }) {
  if (!error?.message) return null
  return (
    <p id={id} role="alert" className="t-body-sm mt-1.5 flex items-center gap-1.5 text-danger">
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm-.75 3.25h1.5v4.5h-1.5v-4.5Zm0 5.75h1.5V12h-1.5v-1.5Z" /></svg>
      {error.message}
    </p>
  )
}

export function Contact({ lead = false }: { lead?: boolean }) {
  const H = lead ? 'h1' : 'h2'
  const { t, locale } = useLocale()
  const f = t.contact.form
  // zod + its resolver load on first validation, keeping them out of the page's initial JS.
  const resolver = useMemo<Resolver<BookingInput, unknown, Booking>>(() => {
    let cached: Resolver<BookingInput, unknown, Booking> | null = null
    return async (values, ctx, options) => {
      if (!cached) {
        const [{ zodResolver }, { bookingSchema }] = await Promise.all([import('@hookform/resolvers/zod'), import('../../lib/bookingSchema')])
        cached = zodResolver(bookingSchema(t)) as unknown as Resolver<BookingInput, unknown, Booking>
      }
      return cached(values, ctx, options)
    }
  }, [t])
  const [sentHref, setSentHref] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput, unknown, Booking>({
    resolver,
    mode: 'onTouched',
    defaultValues: { name: '', phone: '', district: '', appliance: '', problem: '', time: '' },
  })

  const onSubmit = (data: Booking) => {
    const href = whatsappLink(formatBooking(data, t))
    setSentHref(href)
    // (window.open with 'noopener' always returns null, so detach the opener manually.)
    const win = window.open(href, '_blank')
    if (win) win.opener = null
    else window.location.href = href
  }

  const fieldProps = (name: keyof BookingInput) => ({
    id: `bf-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `bf-${name}-err` : undefined,
  })

  return (
    <section id="contact" className={`section frost-top ${lead ? 'section-lead' : 'border-t border-hairline'}`} aria-labelledby="contact-title">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          {lead && <Breadcrumb page="contact" />}
          <H id="contact-title" className="t-display-lg text-ink">
            {t.contact.title}
          </H>
          <p className="t-body-lg measure mt-4 text-ink-muted">{t.contact.intro}</p>

          <a
            href={site.phone.tel}
            dir="ltr"
            className="contact-number mt-10 block font-semibold tracking-tight text-ink transition-colors hover:text-ice-soft"
          >
            {site.phone.display}
          </a>
          <p className="mt-3 flex items-center gap-2 text-ink-muted">
            <Icon name="clock" size={18} className="text-ice" />
            {t.contact.available}
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:max-w-md">
            <a href={site.phone.tel} className="btn btn-lg btn-call">
              <Icon name="phone" size={20} />
              {t.contact.callLabel}
            </a>
            <a href={whatsappLink(t.hero.waMessage)} target="_blank" rel="noopener" className="btn btn-lg btn-wa">
              <Icon name="whatsapp" size={20} className="wa-glyph" />
              {t.contact.whatsappLabel}
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="card grid gap-5 p-6 sm:grid-cols-2 md:p-8" lang={locale}>
          <div>
            <label htmlFor="bf-name" className="form-label">{f.name}</label>
            <input {...register('name')} {...fieldProps('name')} autoComplete="name" className="field" />
            <FieldMessage id="bf-name-err" error={errors.name} />
          </div>
          <div>
            <label htmlFor="bf-phone" className="form-label">{f.phone}</label>
            <input
              {...register('phone')}
              {...fieldProps('phone')}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="05XXXXXXXX"
              className="field text-start rtl:text-right"
            />
            {errors.phone ? <FieldMessage id="bf-phone-err" error={errors.phone} /> : <p className="t-body-sm mt-1.5 text-ink-subtle">{f.phoneHint}</p>}
          </div>
          <div>
            <label htmlFor="bf-district" className="form-label">{f.district}</label>
            <input {...register('district')} {...fieldProps('district')} list="bf-districts" placeholder={f.districtPlaceholder} className="field" />
            <datalist id="bf-districts">
              {site.districts.map((d) => (
                <option key={d.en} value={d[locale]} />
              ))}
            </datalist>
            <FieldMessage id="bf-district-err" error={errors.district} />
          </div>
          <div>
            <label htmlFor="bf-appliance" className="form-label">{f.appliance}</label>
            <select {...register('appliance')} {...fieldProps('appliance')} className="field">
              <option value="" disabled>{f.appliancePlaceholder}</option>
              {applianceIds.map((id) => (
                <option key={id} value={id}>{t.services.items[id].title}</option>
              ))}
            </select>
            <FieldMessage id="bf-appliance-err" error={errors.appliance} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bf-problem" className="form-label">{f.problem}</label>
            <textarea {...register('problem')} {...fieldProps('problem')} rows={4} placeholder={f.problemPlaceholder} className="field resize-y" />
            <FieldMessage id="bf-problem-err" error={errors.problem} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bf-time" className="form-label">{f.time}</label>
            <select {...register('time')} {...fieldProps('time')} className="field">
              <option value="" disabled>{f.timePlaceholder}</option>
              {timeIds.map((id) => (
                <option key={id} value={id}>{f.times[id]}</option>
              ))}
            </select>
            <FieldMessage id="bf-time-err" error={errors.time} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={isSubmitting} className="btn btn-lg btn-wa w-full disabled:opacity-60">
              <Icon name="whatsapp" size={20} className="wa-glyph" />
              {f.submit}
            </button>
            <p className="t-body-sm mt-3 text-ink-subtle">
              {f.note}
              {sentHref && (
                <>
                  {' '}
                  <a href={sentHref} target="_blank" rel="noopener" className="link-ice inline-flex items-center gap-1">
                    {t.cta.whatsapp}
                    <Icon name="arrow" size={14} className="flip-rtl" />
                  </a>
                </>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
