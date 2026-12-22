import type { Metadata } from 'next'
import { Icon } from '@/components/Icon'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { LeadForm } from '@/components/LeadForm'
import { PriceTag, ProductCard } from '@/components/ProductCard'
import { ProductGallery } from '@/components/ProductGallery'
import { isLocale, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { StickyBuy } from '@/components/StickyBuy'
import { priceText } from '@/lib/data'
import { getPayloadClient, getSettings, mediaUrl, telHref } from '@/lib/payload'

type Props = { params: Promise<{ locale: string; slug: string }> }

const getProduct = cache(async (slug: string, locale: Locale) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    locale,
    depth: 1,
    limit: 1,
    where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] },
  })
  return res.docs[0] ?? null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const p = await getProduct(slug, locale)
  if (!p) return {}
  const img = mediaUrl(p.images?.[0], 'large')
  return {
    title: p.title,
    description: p.summary ?? undefined,
    openGraph: img ? { images: [img] } : undefined,
  }
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const p = await getProduct(slug, locale)
  if (!p) notFound()

  const category = typeof p.category === 'object' ? p.category : null
  const images = (p.images ?? [])
    .map((m) => ({ full: mediaUrl(m, 'large'), alt: typeof m === 'object' ? m.alt : p.title }))
    .filter((x): x is { full: string; alt: string } => Boolean(x.full))

  const payload = await getPayloadClient()
  const settings = await getSettings(locale)
  const related = category
    ? await payload.find({
        collection: 'products',
        locale,
        depth: 1,
        limit: 4,
        where: {
          and: [{ category: { equals: category.id } }, { id: { not_equals: p.id } }, { published: { equals: true } }],
        },
      })
    : null

  const hasPrice = p.showPrice && typeof p.price === 'number' && p.price > 0

  return (
    <>
      <StickyBuy
        title={p.title}
        price={priceText(p, locale)}
        image={mediaUrl(p.images?.[0], 'thumb')}
        cta={hasPrice ? t.form.installTitle : t.products.askPrice}
        phone={settings.phone}
        telHref={settings.phone ? telHref(settings.phone) : undefined}
        hideWhen={['.product__price', '#narx', '.footer']}
        formId="narx"
      />
      <section className="section product">
        <div className="container">
          <nav className="crumbs">
            <Link href={`/${locale}/mahsulotlar`}>{t.products.title}</Link>
            {category && (
              <>
                <span>/</span>
                <Link href={`/${locale}/mahsulotlar?kategoriya=${category.slug}`}>{category.title}</Link>
              </>
            )}
          </nav>

          <div className="product__grid">
            <ProductGallery images={images} title={p.title} />

            <div className="product__info">
              {category && <span className="pcard__cat">{category.title}</span>}
              <h1>{p.title}</h1>
              {p.summary && <p className="product__summary">{p.summary}</p>}

              <dl className="product__meta">
                {p.sku && (
                  <>
                    <dt>{t.products.sku}</dt>
                    <dd>{p.sku}</dd>
                  </>
                )}
                {p.gasType && p.gasType.length > 0 && (
                  <>
                    <dt>{t.products.gas}</dt>
                    <dd>{p.gasType.map((g) => (g === 'cng' ? t.products.cng : t.products.lpg)).join(', ')}</dd>
                  </>
                )}
                <dt>&nbsp;</dt>
                <dd className={p.inStock ? 'stock stock--yes' : 'stock'}>
                  {p.inStock ? t.products.inStock : t.products.outOfStock}
                </dd>
              </dl>

              <div className="product__price">
                <PriceTag p={p} t={t} />
              </div>

              <div className="product__form" id="narx">
                <h2>{hasPrice ? t.form.installTitle : t.products.priceRequestTitle}</h2>
                <p className="muted">{hasPrice ? t.form.installText : t.products.priceRequestText}</p>
                <LeadForm t={t} locale={locale} type={hasPrice ? 'install' : 'price'} productId={p.id} compact />
              </div>
            </div>
          </div>

          <div className="product__details">
            {p.description && (
              <div className="product__desc">
                {p.description.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}
            {p.specs && p.specs.length > 0 && (
              <div>
                <h2 className="h3">{t.products.specs}</h2>
                <table className="specs">
                  <tbody>
                    {p.specs.map((s) => (
                      <tr key={s.id}>
                        <th>{s.label}</th>
                        <td>{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {p.documents && p.documents.length > 0 && (
              <div>
                <h2 className="h3">{t.products.documents}</h2>
                <ul className="docs">
                  {p.documents.map((d) => {
                    const url = mediaUrl(d.file)
                    return url ? (
                      <li key={d.id}>
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          <Icon name="file" size={18} className="docs__icon" /> {d.title}
                        </a>
                      </li>
                    ) : null
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {related && related.docs.length > 0 && (
        <section className="section section--alt">
          <div className="container">
            <h2 className="h2">{t.products.related}</h2>
            <div className="grid grid--products">
              {related.docs.map((r) => (
                <ProductCard key={r.id} p={r} t={t} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
