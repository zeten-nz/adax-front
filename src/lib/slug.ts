import type { Field, FieldHook } from 'payload'

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[ʻʼ'`’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** `from` maydonidan slug yasaydi (agar slug bo'sh bo'lsa) */
const formatSlug =
  (from: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const source = data?.[from]
    if (typeof source === 'string') return slugify(source)
    return value
  }

export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  label: 'Slug (URL)',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: "Bo'sh qoldirsangiz nomidan avtomatik yasaladi",
  },
  hooks: { beforeValidate: [formatSlug(from)] },
})
