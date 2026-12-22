'use client'

import { useState } from 'react'
import { REGIONS } from '@/lib/regions'

/**
 * O'zbekiston viloyatlarining olti burchakli (hex) sxematik xaritasi.
 * Har viloyat bitta katak, joylashuvi taxminan geografik (g'arb → sharq).
 * Hamkori bor viloyat to'q sariq, bo'shi oq. Bosilganda pastda ma'lumot va
 * "Shu viloyatdan ariza" tugmasi chiqadi: u formadagi viloyatni tanlab, formaga olib boradi.
 */

// [ustun, qator]; toq qatorlar yarim katak o'ngga suriladi
const LAYOUT: Record<string, [number, number]> = {
  qoraqalpogiston: [0, 0],
  navoiy: [1, 0],
  jizzax: [2, 0],
  'toshkent-v': [3, 0],
  namangan: [4, 0],
  xorazm: [0, 1],
  buxoro: [1, 1],
  sirdaryo: [2, 1],
  'toshkent-sh': [3, 1],
  andijon: [4, 1],
  samarqand: [2, 2],
  fargona: [4, 2],
  qashqadaryo: [1, 3],
  surxondaryo: [2, 4],
}

// Katak ichida sig'ishi uchun qisqa nomlar
const SHORT: Record<string, { uz: string; ru: string }> = {
  qoraqalpogiston: { uz: "Qoraqalpog'iston", ru: 'Каракалпакстан' },
  'toshkent-v': { uz: 'Toshkent v.', ru: 'Ташкент. обл.' },
  'toshkent-sh': { uz: 'Toshkent sh.', ru: 'г. Ташкент' },
}

const S = 50 // katak radiusi
const W = Math.sqrt(3) * S
const PAD = 8

function center(col: number, row: number): [number, number] {
  const x = PAD + W / 2 + col * W + (row % 2 ? W / 2 : 0)
  const y = PAD + S + row * S * 1.5
  return [x, y]
}

function hexPath(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90)
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  })
  return `M${pts.join('L')}Z`
}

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

type Props = {
  locale: 'uz' | 'ru'
  counts: Record<string, number>
  formId: string
  labels: Labels
}

export function RegionMap({ locale, counts, formId, labels }: Props) {
  const [active, setActive] = useState<string | null>(null)
  const width = PAD * 2 + W * 5.5
  const height = PAD * 2 + S * 2 + S * 1.5 * 4

  const choose = (value: string) => {
    const form = document.getElementById(formId)
    const select = form?.querySelector<HTMLSelectElement>('select[name="region"]')
    if (select) select.value = value
    form?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => form?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true }), 500)
  }

  const activeRegion = REGIONS.find((r) => r.value === active)
  const activeCount = active ? (counts[active] ?? 0) : 0

  return (
    <div className="rmap">
      <svg className="rmap__svg" viewBox={`0 0 ${width.toFixed(0)} ${height.toFixed(0)}`} role="group">
        {REGIONS.map((r, i) => {
          const pos = LAYOUT[r.value]
          if (!pos) return null
          const [cx, cy] = center(pos[0], pos[1])
          const n = counts[r.value] ?? 0
          const name = SHORT[r.value]?.[locale] ?? r[locale]
          return (
            <g
              key={r.value}
              className={`rmap__cell ${n ? 'is-has' : 'is-empty'} ${active === r.value ? 'is-active' : ''}`}
              style={{ ['--i' as string]: i }}
              tabIndex={0}
              role="button"
              aria-pressed={active === r.value}
              aria-label={`${r[locale]}: ${n ? `${n} ${labels.has}` : labels.legendEmpty}`}
              onClick={() => setActive(r.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setActive(r.value)
                }
              }}
            >
              <path d={hexPath(cx, cy, S - 3)} />
              <text x={cx} y={n ? cy - 4 : cy + 4} className={name.length > 12 ? 'is-long' : ''}>
                {name}
              </text>
              {n > 0 && (
                <text x={cx} y={cy + 16} className="rmap__num">
                  {n}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      <div className="rmap__legend">
        <span>
          <i className="is-has" /> {labels.legendHas}
        </span>
        <span>
          <i className="is-empty" /> {labels.legendEmpty}
        </span>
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
            <button type="button" className="btn btn--primary" onClick={() => choose(activeRegion.value)}>
              {labels.cta}
            </button>
          </div>
        ) : (
          <p className="rmap__pick">{labels.pick}</p>
        )}
      </div>
    </div>
  )
}
