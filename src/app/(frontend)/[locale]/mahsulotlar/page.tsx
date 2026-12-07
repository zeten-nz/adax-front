import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/ProductCard'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getPayloadClient } from '@/lib/payload'
import type { Where } from 'payload'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ kategoriya?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  return { title: t.products.title, description: t.products.subtitle }
}

export default async function Catalog({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { kategoriya } = await searchParams
  const t = getDict(locale)
  const payload = await getPayloadClient()

  const categories = await payload.find({ collection: 'categories', locale, limit: 50, sort: 'order', depth: 0 })
  const active = categories.docs.find((c) => c.slug === kategoriya)

  const where: Where = { published: { equals: true } }
  if (active) where.category = { equals: active.id }

  const products = await payload.find({ collection: 'products', locale, depth: 1, limit: 200, sort: 'order', where })

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{active?.title ?? t.products.title}</h1>
          <p>{active?.description ?? t.products.subtitle}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="chips">
            <Link href={`/${locale}/mahsulotlar`} className={`chip ${!active ? 'is-active' : ''}`}>
              {t.products.all}
            </Link>
            {categories.docs.map((c) => (
              <Link
                key={c.id}
                href={`/${locale}/mahsulotlar?kategoriya=${c.slug}`}
                className={`chip ${active?.id === c.id ? 'is-active' : ''}`}
              >
                {c.title}
              </Link>
            ))}
          </div>
          {products.docs.length ? (
            <div className="grid grid--products">
              {products.docs.map((p) => (
                <ProductCard key={p.id} p={p} t={t} locale={locale} />
              ))}
            </div>
          ) : (
            <p className="muted">{t.products.empty}</p>
          )}
        </div>
      </section>
    </>
  )
}
