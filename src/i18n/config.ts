export const LOCALES = ['uz', 'ru'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'uz'

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v)
