import type { Product } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import type { SelectorCar } from '@/components/CarSelector'
import { formatPrice, getPayloadClient, mediaUrl } from './payload'

export const priceText = (p: Product, locale: Locale) => {
  const t = getDict(locale)
  return p.showPrice && typeof p.price === 'number' && p.price > 0
    ? `${formatPrice(p.price)} ${t.products.sum}`
    : t.products.askPrice
}

export async function getSelectorCars(locale: Locale): Promise<SelectorCar[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'cars',
    locale,
    depth: 2,
    limit: 1000,
    sort: 'brand',
    where: { published: { equals: true } },
  })
  return docs.map((c) => ({
    id: c.id,
    brand: c.brand,
    model: c.model,
    engine: c.engine ?? '',
    note: c.note,
    kit: (c.kit ?? [])
      .filter((p): p is Product => typeof p === 'object' && p !== null && p.published !== false)
      .map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug ?? String(p.id),
        img: mediaUrl(p.images?.[0], 'thumb'),
        price: priceText(p, locale),
      })),
  }))
}
