'use client'

import { startTransition, useActionState } from 'react'
import { submitLead, type LeadState } from '@/app/(frontend)/actions'
import type { Dict } from '@/i18n/dict'
import type { Locale } from '@/i18n/config'
import { REGIONS } from '@/lib/regions'

type Props = {
  t: Dict
  locale: Locale
  type: 'install' | 'dealer' | 'price' | 'contact'
  productId?: number
  fields?: Array<'region' | 'company' | 'car' | 'message'>
  defaultCar?: string
  compact?: boolean
  /** Formaga id (masalan xaritadan viloyatni tanlash uchun) */
  id?: string
  /** 'Siz kimsiz?' tanlovi (hamkorlik formasi) */
  partnerTypes?: ReadonlyArray<{ value: string; label: string }>
  partnerTypeLabel?: string
}

const initial: LeadState = { status: 'idle' }

export function LeadForm({ t, locale, type, productId, fields = [], defaultCar, compact, id, partnerTypes, partnerTypeLabel }: Props) {
  const [state, action, pending] = useActionState(submitLead, initial)

  if (state.status === 'ok') {
    return (
      <div className="form-success" role="status">
        <span className="form-success__icon">✓</span>
        <p>{t.form.success}</p>
      </div>
    )
  }

  return (
    <form
      // "action" prop React 19 da formani avtomatik tozalaydi; xatolikda kiritilganlar
      // yo'qolmasligi uchun onSubmit orqali yuboramiz
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        startTransition(() => action(fd))
      }}
      id={id}
      className={`lead-form ${compact ? 'lead-form--compact' : ''}`} noValidate>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="locale" value={locale} />
      {productId && <input type="hidden" name="product" value={productId} />}
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

      {partnerTypes && partnerTypes.length > 0 && (
        <fieldset className="ptype">
          <legend>{partnerTypeLabel}</legend>
          {partnerTypes.map((p, i) => (
            <label key={p.value} className="ptype__opt">
              <input type="radio" name="partnerType" value={p.value} defaultChecked={i === 0} />
              <span>{p.label}</span>
            </label>
          ))}
        </fieldset>
      )}

      <div className="lead-form__row">
        <label className="field">
          <span>{t.form.name}</span>
          <input name="name" required autoComplete="name" aria-invalid={state.field === 'name'} />
          {state.field === 'name' && <em className="field__error">{t.form.invalidName}</em>}
        </label>
        <label className="field">
          <span>{t.form.phone}</span>
          <input
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="+998"
            aria-invalid={state.field === 'phone'}
          />
          {state.field === 'phone' && <em className="field__error">{t.form.invalidPhone}</em>}
        </label>
      </div>

      {(fields.includes('region') || fields.includes('company')) && (
        <div className="lead-form__row">
          {fields.includes('region') && (
            <label className="field">
              <span>{t.form.region}</span>
              <select name="region" defaultValue="">
                <option value="">-</option>
                {REGIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r[locale]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {fields.includes('company') && (
            <label className="field">
              <span>{t.form.company}</span>
              <input name="company" />
            </label>
          )}
        </div>
      )}

      {fields.includes('car') && (
        <label className="field">
          <span>{t.form.car}</span>
          <input name="car" defaultValue={defaultCar} />
        </label>
      )}

      {fields.includes('message') && (
        <label className="field">
          <span>{t.form.message}</span>
          <textarea name="message" rows={4} />
        </label>
      )}

      {state.status === 'error' && !state.field && <p className="form-error">{t.form.error}</p>}

      <button type="submit" className="btn btn--primary" disabled={pending}>
        {pending ? t.form.sending : t.form.send}
      </button>
    </form>
  )
}
