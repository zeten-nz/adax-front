'use client'

import { useState } from 'react'
import type { Dict } from '@/i18n/dict'

type Props = { t: Dict; petrol: number; methane: number; propane: number }

const fmt = (n: number) =>
  new Intl.NumberFormat('ru-RU').format(Math.max(0, Math.round(n / 1000) * 1000)).replace(/ /g, ' ')

export function Calculator({ t, petrol, methane, propane }: Props) {
  const [v, setV] = useState({ km: 3000, cons: 9, petrol, methane, propane })
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((s) => ({ ...s, [k]: Math.max(0, Number(e.target.value) || 0) }))

  const units = (v.km / 100) * v.cons // oyiga benzin litri
  const petrolCost = units * v.petrol
  const methaneSave = petrolCost - units * v.methane
  const propaneSave = petrolCost - units * 1.15 * v.propane

  const inputs: Array<[keyof typeof v, string, number]> = [
    ['km', t.calc.mileage, 100],
    ['cons', t.calc.consumption, 0.5],
    ['petrol', t.calc.petrol, 100],
    ['methane', t.calc.methane, 100],
    ['propane', t.calc.propane, 100],
  ]

  return (
    <div className="calc">
      <div className="calc__inputs">
        {inputs.map(([k, label, step]) => (
          <label key={k} className="field field--dark">
            <span>{label}</span>
            <input type="number" min={0} step={step} value={v[k]} onChange={set(k)} inputMode="decimal" />
          </label>
        ))}
      </div>
      <div className="calc__results">
        <div className="calc__res calc__res--cng">
          <span>{t.calc.saveMethane}</span>
          <b>{fmt(methaneSave)}</b>
          <small>
            {t.calc.month} · <b>{fmt(methaneSave * 12)}</b> {t.calc.year}
          </small>
        </div>
        <div className="calc__res">
          <span>{t.calc.savePropane}</span>
          <b>{fmt(propaneSave)}</b>
          <small>
            {t.calc.month} · <b>{fmt(propaneSave * 12)}</b> {t.calc.year}
          </small>
        </div>
        <p className="calc__note">{t.calc.note}</p>
      </div>
    </div>
  )
}
