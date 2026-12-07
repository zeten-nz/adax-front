import type { Metadata } from 'next'
import { Manrope, Unbounded } from 'next/font/google'
import { notFound } from 'next/navigation'
import React from 'react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getSettings, telHref } from '@/lib/payload'
import '../styles.css'

const display = Unbounded({ subsets: ['latin', 'cyrillic'], weight: ['500', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin', 'cyrillic'], weight: ['400', '500', '600', '700'], variable: '--font-body' })

// Sahifalar har so'rovda bazadan o'qiladi: admin paneldagi o'zgarish darhol saytda ko'rinadi
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
    title: { default: `ADAX: ${t.hero.eyebrow}`, template: '%s | ADAX' },
    description: t.hero.subtitle,
    icons: { icon: '/icon.svg' },
    alternates: { languages: { uz: '/uz', ru: '/ru' } },
    openGraph: { siteName: 'ADAX', locale: locale === 'uz' ? 'uz_UZ' : 'ru_RU', type: 'website' },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const s = await getSettings(locale)

  return (
    <html lang={locale} className={`${display.variable} ${body.variable}`}>
      <body>
        <Header locale={locale} t={t} phone={s.phone} telHref={telHref(s.phone)} />
        <main>{children}</main>
        <Footer locale={locale} t={t} s={s} />
      </body>
    </html>
  )
}
