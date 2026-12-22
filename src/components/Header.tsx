'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Dict } from '@/i18n/dict'
import type { Locale } from '@/i18n/config'
import { Icon, type IconName } from '@/components/Icon'

type Props = { locale: Locale; t: Dict; phone?: string | null; telHref?: string }

export function Header({ locale, t, phone, telHref }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  // Menyu ochiq paytda orqadagi sahifa aylanmasin, Esc bilan yopilsin
  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('nav-lock')
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('nav-lock')
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const links: { href: string; label: string; icon: IconName }[] = [
    { href: `/${locale}/mahsulotlar`, label: t.nav.products, icon: 'package' },
    { href: `/${locale}/tanlash`, label: t.nav.selector, icon: 'car' },
    { href: `/${locale}/tekshirish`, label: t.nav.verify, icon: 'shield' },
    { href: `/${locale}/hamkorlik`, label: t.nav.partners, icon: 'users' },
    { href: `/${locale}/servis`, label: t.nav.service, icon: 'pin' },
    { href: `/${locale}/biz-haqimizda`, label: t.nav.about, icon: 'flag' },
    { href: `/${locale}/kontaktlar`, label: t.nav.contacts, icon: 'message' },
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
              <span className="nav__icon" aria-hidden="true">
                <Icon name={l.icon} size={20} />
              </span>
              {l.label}
            </Link>
          ))}
          <div className="nav__cta">
            <Link href={`/${locale}/kontaktlar`} className="btn btn--primary">
              {t.extra.footerWrite}
            </Link>
            {phone && (
              <a href={telHref} className="btn btn--line">
                <Icon name="phone" size={18} /> {phone}
              </a>
            )}
          </div>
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
