import { createContext, useContext } from 'react'
import ar from './ar.json'
import en from './en.json'
import ur from './ur.json'
import type { Locale } from '../config/site'
import { isRtl } from '../config/site'

export type Dict = typeof en
export const dictionaries: Record<Locale, Dict> = { ar, en, ur }

export const languageNames: Record<Locale, { native: string; short: string }> = {
  ar: { native: 'العربية', short: 'ع' },
  en: { native: 'English', short: 'EN' },
  ur: { native: 'اردو', short: 'ار' },
}

export interface LocaleValue {
  locale: Locale
  t: Dict
  dir: 'rtl' | 'ltr'
}

export const LocaleContext = createContext<LocaleValue>({ locale: 'ar', t: ar, dir: 'rtl' })
export const useLocale = () => useContext(LocaleContext)
export const makeLocaleValue = (locale: Locale): LocaleValue => ({
  locale,
  t: dictionaries[locale],
  dir: isRtl(locale) ? 'rtl' : 'ltr',
})

/** Replace {key} tokens */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
