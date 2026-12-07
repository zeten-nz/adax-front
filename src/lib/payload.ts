import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Media } from '@/payload-types'

export const getPayloadClient = cache(() => getPayload({ config }))

export const getSettings = cache(async (locale: 'uz' | 'ru') => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', locale, depth: 1 })
})

/** Media maydonidan URL olish (o'lcham bo'lsa uni) */
export function mediaUrl(
  m: number | Media | null | undefined,
  size?: 'thumb' | 'large',
): string | null {
  if (!m || typeof m === 'number') return null
  if (size && m.sizes?.[size]?.url) return m.sizes[size]!.url!
  return m.url ?? null
}

export const formatPrice = (n: number) => new Intl.NumberFormat('ru-RU').format(n).replace(/ /g, ' ')

export const telHref = (phone?: string | null) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined)
