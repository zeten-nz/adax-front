import Link from 'next/link'
import type { Product } from '@/payload-types'
import type { Dict } from '@/i18n/dict'
import type { Locale } from '@/i18n/config'
import { formatPrice, mediaUrl } from '@/lib/payload'

export function PriceTag({ p, t }: { p: Product; t: Dict }) {
  if (p.showPrice && typeof p.price === 'number' && p.price > 0) {
    return (
      <span className="price">
        {typeof p.oldPrice === 'number' && p.oldPrice > p.price && (
          <s className="price__old">{formatPrice(p.oldPrice)}</s>
        )}
        <b>{formatPrice(p.price)}</b> {t.products.sum}
      </span>
    )
  }
  return <span className="price price--ask">{t.products.askPrice}</span>
}

export function ProductCard({ p, t, locale }: { p: Product; t: Dict; locale: Locale }) {
  const img = mediaUrl(p.images?.[0], 'thumb')
  const category = typeof p.category === 'object' ? p.category : null
  return (
    <Link href={`/${locale}/mahsulotlar/${p.slug}`} className="pcard">
      <div className="pcard__img">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={p.title} loading="lazy" />
        ) : (
          <span className="pcard__noimg">ADAX</span>
        )}
      </div>
      <div className="pcard__body">
        {category && <span className="pcard__cat">{category.title}</span>}
        <h3 className="pcard__title">{p.title}</h3>
        {p.summary && <p className="pcard__summary">{p.summary}</p>}
        <div className="pcard__foot">
          <PriceTag p={p} t={t} />
          <span className="pcard__arrow" aria-hidden>
            →
          </span>
        </div>
      </div>
    </Link>
  )
}
