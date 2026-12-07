'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Dict } from '@/i18n/dict'
import type { Locale } from '@/i18n/config'

type Props = { locale: Locale; t: Dict; phone?: string | null; telHref?: string }

export function Header({ locale, t, phone, telHref }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  const links = [
    { href: `/${locale}/mahsulotlar`, label: t.nav.products },
    { href: `/${locale}/tanlash`, label: t.nav.selector },
    { href: `/${locale}/tekshirish`, label: t.nav.verify },
    { href: `/${locale}/hamkorlik`, label: t.nav.partners },
    { href: `/${locale}/servis`, label: t.nav.service },
    { href: `/${locale}/biz-haqimizda`, label: t.nav.about },
    { href: `/${locale}/kontaktlar`, label: t.nav.contacts },
  ]

  const other: Locale = locale === 'uz' ? 'ru' : 'uz'
  const switchHref = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${other}`) || `/${other}`

  return (
    <header className="header">
      <div className="container header__inner">
        <Link href={`/${locale}`} className="header__logo" aria-label="ADAX">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/adax-logo.png" alt="ADAX" width={120} height={18} />
        </Link>

        <nav className={`nav ${open ? 'nav--open' : ''}`} aria-label="Menu">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`nav__link ${pathname.startsWith(l.href) ? 'is-active' : ''}`}
            >
              {l.label}
            </Link>
          ))}
          {phone && (
            <a href={telHref} className="nav__phone-mobile">
              {phone}
            </a>
          )}
        </nav>

        <div className="header__actions">
          {phone && (
            <a href={telHref} className="header__phone">
              {phone}
            </a>
          )}
          <Link href={switchHref} className="lang" hrefLang={other}>
            {other.toUpperCase()}
          </Link>
          <button
            type="button"
            className={`burger ${open ? 'is-open' : ''}`}
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
