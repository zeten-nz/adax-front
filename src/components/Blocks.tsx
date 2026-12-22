import type { ReactNode } from 'react'
import { Icon, type IconName } from '@/components/Icon'
import { telHref } from '@/lib/payload'

/** Ikonkali kartalar to'plami. dark: to'q ko'k bo'lim ichida, light: oq fonda. */
export function IconCards({
  items,
  variant = 'light',
}: {
  items: ReadonlyArray<{ icon: IconName; t: string; d: string }>
  variant?: 'light' | 'dark'
}) {
  return (
    <div className={`grid grid--4 perks perks--${variant}`}>
      {items.map((b, i) => (
        <div key={b.t} className="perk" data-reveal style={{ ['--d' as string]: `${i * 90}ms` }}>
          <span className="perk__icon">
            <Icon name={b.icon} size={26} />
          </span>
          <h3>{b.t}</h3>
          <p>{b.d}</p>
        </div>
      ))}
    </div>
  )
}

/** Raqamli qadamlar chizig'i (ekranga kirganda to'ladi) */
export function Steps({ items }: { items: ReadonlyArray<{ t: string; d: string }> }) {
  return (
    <ol className="steps" data-reveal style={{ ['--n' as string]: items.length }}>
      {items.map((s, i) => (
        <li key={s.t} className="step" style={{ ['--d' as string]: `${200 + i * 220}ms` }}>
          <span className="step__dot">{i + 1}</span>
          <h3>{s.t}</h3>
          <p>{s.d}</p>
        </li>
      ))}
    </ol>
  )
}

/** Formaning yon tomoni: sarlavha, afzalliklar ro'yxati, (bo'lsa) telefon va Telegram */
export function FormAside({
  title,
  text,
  points,
  phone,
  telegram,
  contactTitle,
  children,
}: {
  title: string
  text?: string
  points?: ReadonlyArray<string>
  phone?: string | null
  telegram?: string | null
  contactTitle?: string
  children?: ReactNode
}) {
  return (
    <aside className="partner-aside" data-reveal>
      <h2 className="h2">{title}</h2>
      {text && <p className="section__sub">{text}</p>}
      {points && points.length > 0 && (
        <ul className="checklist">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {children}
      {(phone || telegram) && (
        <div className="contact-card">
          <b>{contactTitle}</b>
          <div className="contact-card__btns">
            {phone && (
              <a className="btn btn--line" href={telHref(phone)}>
                <Icon name="phone" size={18} /> {phone}
              </a>
            )}
            {telegram && (
              <a className="btn btn--tg" href={telegram} target="_blank" rel="noopener noreferrer">
                <Icon name="send" size={18} /> Telegram
              </a>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
