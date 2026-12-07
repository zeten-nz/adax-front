import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/LeadForm'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  return { title: t.partners.title, description: t.partners.subtitle }
}

export default async function Partners({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  return (
    <>
      <section className="page-head page-head--accent">
        <div className="container">
          <h1>{t.partners.title}</h1>
          <p>{t.partners.subtitle}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="grid grid--4 why">
            {t.partners.benefits.map((b, i) => (
              <div key={b.t} className="why__item">
                <span className="why__num">0{i + 1}</span>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--alt">
        <div className="container cta-block">
          <div>
            <h2 className="h2">{t.partners.formTitle}</h2>
            <p className="section__sub">{t.partners.subtitle}</p>
          </div>
          <LeadForm t={t} locale={locale} type="dealer" fields={['region', 'company', 'message']} />
        </div>
      </section>
    </>
  )
}
