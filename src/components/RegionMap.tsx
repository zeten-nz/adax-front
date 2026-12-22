'use client'

import { useState } from 'react'
import { REGIONS } from '@/lib/regions'
import { UZ_MAP, UZ_MAP_VIEWBOX } from '@/lib/uzMap'

/**
 * O'zbekiston viloyatlari xaritasi (haqiqiy chegaralar: geoBoundaries / OpenStreetMap).
 * Hamkori bor viloyat to'q sariq, bo'shi och rangda. Bosilganda pastda ma'lumot va
 * "Shu viloyatdan ariza" tugmasi chiqadi: u formadagi viloyatni tanlab, formaga olib boradi.
 */

// Yozuv joyini qo'lda to'g'rilash (kichik viloyatlar bir-biriga yopishmasin)
const LABEL_POS: Record<string, [number, number]> = {
  'toshkent-v': [648, 236],
  'toshkent-sh': [594, 262],
  namangan: [702, 276],
  andijon: [766, 300],
  fargona: [716, 330],
  sirdaryo: [585, 322],
  jizzax: [530, 312],
}

// Kichik viloyatlar uchun qisqa nom
const SHORT: Record<string, { uz: string; ru: string }> = {
  'toshkent-v': { uz: 'Toshkent v.', ru: 'Ташкент. обл.' },
  'toshkent-sh': { uz: 'Toshkent', ru: 'Ташкент' },
}
const SMALL = new Set(['toshkent-sh', 'namangan', 'andijon', 'fargona', 'sirdaryo'])

type Labels = {
  has: string
  emptyTitle: string
  emptyText: string
  hasText: string
  pick: string
  cta: string
  legendHas: string
  legendEmpty: string
}

export type MapCenter = {
  id: number
  region: string
  name: string
  city?: string | null
  address?: string | null
  phone?: string | null
  mapUrl?: string | null
}

type Props = {
  locale: 'uz' | 'ru'
  counts: Record<string, number>
  formId: string
  labels: Labels
  /** Berilsa (servis sahifasi): viloyat bosilganda shu viloyatdagi servislar ro'yxati chiqadi */
  centers?: MapCenter[]
  onMapLabel?: string
}

export function RegionMap({ locale, counts, formId, labels, centers, onMapLabel }: Props) {
  const [active, setActive] = useState<string | null>(null)
  const choose = (value: string) => {
    const form = document.getElementById(formId)
    const select = form?.querySelector<HTMLSelectElement>('select[name="region"]')
    if (select) select.value = value
    form?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => form?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true }), 500)
  }

  const activeRegion = REGIONS.find((r) => r.value === active)
  const activeCount = active ? (counts[active] ?? 0) : 0
  const activeCenters = centers && active ? centers.filter((c) => c.region === active) : []

  return (
    <div className="rmap">
      <svg className="rmap__svg" viewBox={UZ_MAP_VIEWBOX} role="group">
        {/* Toshkent shahri oxirida chiziladi: viloyat ustida ko'rinsin */}
        {[...UZ_MAP].sort((x, y) => Number(x.value === 'toshkent-sh') - Number(y.value === 'toshkent-sh')).map((m, i) => {
          const r = REGIONS.find((x) => x.value === m.value)
          if (!r) return null
          const n = counts[r.value] ?? 0
          const name = SHORT[r.value]?.[locale] ?? r[locale]
          const [lx, ly] = LABEL_POS[r.value] ?? [m.cx, m.cy]
          const select = () => setActive(r.value)
          return (
            <g
              key={r.value}
              data-region={r.value}
              className={`rmap__cell ${n ? 'is-has' : 'is-empty'} ${active === r.value ? 'is-active' : ''}`}
              style={{ ['--i' as string]: i }}
              tabIndex={0}
              role="button"
              aria-pressed={active === r.value}
              aria-label={`${r[locale]}: ${n ? `${n} ${labels.has}` : labels.legendEmpty}`}
              onClick={select}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  select()
                }
              }}
            >
              <path d={m.d} />
              {r.value === 'toshkent-sh' && <circle className="rmap__city" cx={m.cx} cy={m.cy} r={6} />}
              <text x={lx} y={ly} className={SMALL.has(r.value) ? 'is-small' : ''}>
                {name}
                {n > 0 && <tspan className="rmap__num"> {n}</tspan>}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="rmap__credit">© OpenStreetMap · geoBoundaries</p>

      <div className="rmap__legend">
        <span>
          <i className="is-has" /> {labels.legendHas}
        </span>
        <span>
          <i className="is-empty" /> {labels.legendEmpty}
        </span>
      </div>

      {/* Telefonda xaritadagi yozuvlar juda mayda: viloyatlar tugmalar ro'yxati sifatida ham chiqadi */}
      <div className="rmap__chips" role="group" aria-label={labels.pick}>
        {REGIONS.map((r) => {
          const n = counts[r.value] ?? 0
          return (
            <button
              key={r.value}
              type="button"
              className={`rmap__chip ${n ? 'is-has' : ''} ${active === r.value ? 'is-active' : ''}`}
              aria-pressed={active === r.value}
              onClick={() => setActive(r.value)}
            >
              {SHORT[r.value]?.[locale] ?? r[locale]}
              {n > 0 && <span>{n}</span>}
            </button>
          )
        })}
      </div>

      <div className="rmap__info" aria-live="polite">
        {activeRegion ? (
          <div key={activeRegion.value} className="rmap__card">
            <div>
              <b>{activeRegion[locale]}</b>
              {activeCount ? (
                <p>
                  <strong>
                    {activeCount} {labels.has}
                  </strong>{' '}
                  · {labels.hasText}
                </p>
              ) : (
                <p>
                  <strong>{labels.emptyTitle}.</strong> {labels.emptyText}
                </p>
              )}
            </div>
            {!(centers && activeCount) && (
              <button type="button" className="btn btn--primary" onClick={() => choose(activeRegion.value)}>
                {labels.cta}
              </button>
            )}
          </div>
        ) : null}
        {activeRegion && activeCenters.length > 0 && (
          <ul className="rmap__list">
            {activeCenters.map((c) => (
              <li key={c.id}>
                <b>{c.name}</b>
                <span>{[c.city, c.address].filter(Boolean).join(', ')}</span>
                <span className="rmap__links">
                  {c.phone && <a href={'tel:' + c.phone.replace(/[^\d+]/g, '')}>{c.phone}</a>}
                  {c.mapUrl && (
                    <a href={c.mapUrl} target="_blank" rel="noopener noreferrer">
                      {onMapLabel} ↗
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
        {!activeRegion && <p className="rmap__pick">{labels.pick}</p>}
      </div>
    </div>
  )
}
