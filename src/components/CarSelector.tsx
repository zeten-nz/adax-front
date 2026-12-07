'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { Dict } from '@/i18n/dict'
import type { Locale } from '@/i18n/config'

export type SelectorCar = {
  id: number
  brand: string
  model: string
  engine: string
  note?: string | null
  kit: Array<{ id: number; title: string; slug: string; img: string | null; price: string }>
}

type Props = { cars: SelectorCar[]; t: Dict; locale: Locale; compact?: boolean }

const uniq = (xs: string[]) => Array.from(new Set(xs)).sort((a, b) => a.localeCompare(b))

export function CarSelector({ cars, t, locale, compact }: Props) {
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [engine, setEngine] = useState('')

  const brands = useMemo(() => uniq(cars.map((c) => c.brand)), [cars])
  const models = useMemo(() => uniq(cars.filter((c) => c.brand === brand).map((c) => c.model)), [cars, brand])
  const engines = useMemo(
    () => uniq(cars.filter((c) => c.brand === brand && c.model === model).map((c) => c.engine).filter(Boolean)),
    [cars, brand, model],
  )

  const match = cars.filter(
    (c) => c.brand === brand && c.model === model && (!engines.length || !engine || c.engine === engine),
  )
  const ready = brand && model && (engines.length <= 1 || engine)

  if (!cars.length) return <p className="muted">{t.selector.noData}</p>

  return (
    <div className={`selector ${compact ? 'selector--compact' : ''}`}>
      <div className="selector__fields">
        <label className="field">
          <span>{t.selector.brand}</span>
          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value)
              setModel('')
              setEngine('')
            }}
          >
            <option value="">{t.selector.choose}</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t.selector.model}</span>
          <select
            value={model}
            disabled={!brand}
            onChange={(e) => {
              setModel(e.target.value)
              setEngine('')
            }}
          >
            <option value="">{t.selector.choose}</option>
            {models.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t.selector.engine}</span>
          <select value={engine} disabled={!model || engines.length === 0} onChange={(e) => setEngine(e.target.value)}>
            <option value="">{engines.length ? t.selector.choose : '-'}</option>
            {engines.map((en) => (
              <option key={en}>{en}</option>
            ))}
          </select>
        </label>
      </div>

      {ready && match.length > 0 && (
        <div className="selector__result">
          {match.map((car) => (
            <div key={car.id} className="kit">
              <h3 className="kit__title">
                {t.selector.result}: {car.brand} {car.model} {car.engine}
              </h3>
              {car.note && <p className="muted">{car.note}</p>}
              <div className="kit__items">
                {car.kit.map((p) => (
                  <Link key={p.id} href={`/${locale}/mahsulotlar/${p.slug}`} className="kit__item">
                    {p.img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.img} alt={p.title} loading="lazy" />
                    )}
                    <span>{p.title}</span>
                    <small>{p.price}</small>
                  </Link>
                ))}
              </div>
              <Link
                href={`/${locale}/kontaktlar?car=${encodeURIComponent(`${car.brand} ${car.model} ${car.engine}`.trim())}`}
                className="btn btn--primary"
              >
                {t.selector.install}
              </Link>
            </div>
          ))}
        </div>
      )}

      <p className="selector__hint muted">
        {t.selector.notFound}{' '}
        <Link href={`/${locale}/kontaktlar`} className="link">
          {t.form.installTitle} →
        </Link>
      </p>
    </div>
  )
}
