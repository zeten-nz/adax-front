// O'zbekiston viloyatlari: kodlar bazada saqlanadi, nomlar sahifada ko'rsatiladi
export const REGIONS = [
  { value: 'toshkent-sh', uz: 'Toshkent shahri', ru: 'г. Ташкент' },
  { value: 'toshkent-v', uz: 'Toshkent viloyati', ru: 'Ташкентская обл.' },
  { value: 'andijon', uz: 'Andijon', ru: 'Андижан' },
  { value: 'fargona', uz: "Farg'ona", ru: 'Фергана' },
  { value: 'namangan', uz: 'Namangan', ru: 'Наманган' },
  { value: 'sirdaryo', uz: 'Sirdaryo', ru: 'Сырдарья' },
  { value: 'jizzax', uz: 'Jizzax', ru: 'Джизак' },
  { value: 'samarqand', uz: 'Samarqand', ru: 'Самарканд' },
  { value: 'buxoro', uz: 'Buxoro', ru: 'Бухара' },
  { value: 'navoiy', uz: 'Navoiy', ru: 'Навои' },
  { value: 'qashqadaryo', uz: 'Qashqadaryo', ru: 'Кашкадарья' },
  { value: 'surxondaryo', uz: 'Surxondaryo', ru: 'Сурхандарья' },
  { value: 'xorazm', uz: 'Xorazm', ru: 'Хорезм' },
  { value: 'qoraqalpogiston', uz: "Qoraqalpog'iston", ru: 'Каракалпакстан' },
] as const

export type RegionValue = (typeof REGIONS)[number]['value']

export const regionName = (value: string | null | undefined, locale: 'uz' | 'ru') =>
  REGIONS.find((r) => r.value === value)?.[locale] ?? value ?? ''
