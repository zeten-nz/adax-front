import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'

const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/mahsulotlar', '/tanlash', '/hamkorlik', '/servis', '/biz-haqimizda', '/kontaktlar']
  const payload = await getPayloadClient()
  const products = await payload.find({
    collection: 'products',
    depth: 0,
    limit: 1000,
    where: { published: { equals: true } },
    select: { slug: true, updatedAt: true },
  })

  const entries: MetadataRoute.Sitemap = []
  for (const locale of ['uz', 'ru']) {
    for (const p of pages) entries.push({ url: `${base}/${locale}${p}` })
    for (const p of products.docs)
      entries.push({ url: `${base}/${locale}/mahsulotlar/${p.slug}`, lastModified: p.updatedAt })
  }
  return entries
}
