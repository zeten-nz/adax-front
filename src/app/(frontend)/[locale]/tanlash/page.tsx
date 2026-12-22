import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CarSelector } from '@/components/CarSelector'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getSelectorCars } from '@/lib/data'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  return { title: t.selector.title, description: t.selector.subtitle }
}

export default async function SelectorPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const cars = await getSelectorCars(locale)
  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{t.selector.title}</h1>
          <p>{t.selector.subtitle}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="info-note" role="note">
            <b>{t.selector.mpiTitle}</b>
            <p>{t.selector.mpiText}</p>
          </div>
          <CarSelector cars={cars} t={t} locale={locale} />
        </div>
      </section>
    </>
  )
}
