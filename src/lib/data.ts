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

/** Har kategoriya uchun bitta namuna rasm (kategoriya rasmi yoki birinchi mahsulot rasmi) */
export async function getCategoryCards(locale: Locale) {
  const payload = await getPayloadClient()
  const cats = await payload.find({ collection: 'categories', locale, depth: 1, limit: 20, sort: 'order' })
  return Promise.all(
    cats.docs.map(async (c) => {
      let image = mediaUrl(typeof c.image === 'object' ? c.image : null, 'large')
      if (!image) {
        const p = await payload.find({
          collection: 'products',
          locale,
          depth: 1,
          limit: 1,
          sort: 'order',
          where: { and: [{ published: { equals: true } }, { category: { equals: c.id } }] },
        })
        const first = p.docs[0]?.images?.[0]
        image = mediaUrl(typeof first === 'object' ? first : null, 'large')
      }
      return { id: c.id, slug: c.slug ?? '', title: c.title, description: c.description ?? '', image }
    }),
  )
}
