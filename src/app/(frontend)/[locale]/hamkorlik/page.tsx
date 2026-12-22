import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/LeadForm'
import { RegionMap } from '@/components/RegionMap'
import { Reveal } from '@/components/Reveal'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getPayloadClient, getSettings, telHref } from '@/lib/payload'

type Props = { params: Promise<{ locale: string }> }

const FORM_ID = 'partner-form'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  return { title: t.partners.title, description: t.partners.subtitle }
}

// Afzalliklar ikonkalari (tartib dict'dagi benefits bilan bir xil)
const ICONS = [
  // narx yorlig'i
  <path key="a" d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Zm5-5.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" />,
  // yuk mashinasi
  <path key="b" d="M2 6h11v9H2zM13 9h4l3 3v3h-7zM6 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />,
  // kalit
  <path key="c" d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5Z" />,
  // karnay
  <path key="d" d="M3 10v4h3l7 4V6L6 10H3Zm13-1.5a4 4 0 0 1 0 7M18.5 6a7.5 7.5 0 0 1 0 12" />,
]

export default async function Partners({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const p = t.partners

  const payload = await getPayloadClient()
  const [settings, centers] = await Promise.all([
    getSettings(locale),
    payload.find({
      collection: 'service-centers',
      where: { published: { equals: true } },
      limit: 1000,
      depth: 0,
      select: { region: true },
    }),
  ])
  const counts: Record<string, number> = {}
  for (const c of centers.docs) if (c.region) counts[c.region] = (counts[c.region] ?? 0) + 1

  return (
    <>
      <Reveal />
      <section className="page-head page-head--accent">
        <div className="container">
          <h1>{p.title}</h1>
          <p>{p.subtitle}</p>
        </div>
      </section>

      {/* Afzalliklar */}
      <section className="section section--navy">
        <div className="container">
          <h2 className="h2" data-reveal>
            {p.benefitsTitle}
          </h2>
          <div className="grid grid--4 perks">
            {p.benefits.map((b, i) => (
              <div key={b.t} className="perk" data-reveal style={{ ['--d' as string]: `${i * 90}ms` }}>
                <span className="perk__icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {ICONS[i % ICONS.length]}
                  </svg>
                </span>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Qadamlar */}
      <section className="section">
        <div className="container">
          <h2 className="h2" data-reveal>
            {p.stepsTitle}
          </h2>
          <ol className="steps" data-reveal>
            {p.steps.map((s, i) => (
              <li key={s.t} className="step" style={{ ['--d' as string]: `${200 + i * 220}ms` }}>
                <span className="step__dot">{i + 1}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Xarita */}
      <section className="section section--alt">
        <div className="container map-block">
          <div data-reveal>
            <h2 className="h2">{p.mapTitle}</h2>
            <p className="section__sub">{p.mapSub}</p>
          </div>
          <div data-reveal>
            <RegionMap
              locale={locale}
              counts={counts}
              formId={FORM_ID}
              labels={{
                has: p.mapHas,
                emptyTitle: p.mapEmptyTitle,
                emptyText: p.mapEmptyText,
                hasText: p.mapHasText,
                pick: p.mapPick,
                cta: p.mapCta,
                legendHas: p.legendHas,
                legendEmpty: p.legendEmpty,
              }}
            />
          </div>
        </div>
      </section>

      {/* Ariza */}
      <section className="section">
        <div className="container cta-block partner-form">
          <aside className="partner-aside" data-reveal>
            <h2 className="h2">{p.formTitle}</h2>
            <p className="section__sub">{p.reply}</p>

            <h3 className="partner-aside__h">{p.getTitle}</h3>
            <ul className="checklist">
              {p.benefits.map((b) => (
                <li key={b.t}>
                  <b>{b.t}:</b> {b.d}
                </li>
              ))}
            </ul>

            <div className="trust">
              <span className="trust__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1.2 13.6-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6Z" />
                </svg>
              </span>
              <div>
                <b>{p.trustTitle}</b>
                <p>{p.trustText}</p>
                <Link className="link" href={`/${locale}/tekshirish`}>
                  {p.trustLink} →
                </Link>
              </div>
            </div>

            {(settings.phone || settings.telegram) && (
              <div className="contact-card">
                <b>{p.contactTitle}</b>
                <div className="contact-card__btns">
                  {settings.phone && (
                    <a className="btn btn--line" href={telHref(settings.phone)}>
                      {settings.phone}
                    </a>
                  )}
                  {settings.telegram && (
                    <a className="btn btn--tg" href={settings.telegram} target="_blank" rel="noopener noreferrer">
                      Telegram
                    </a>
                  )}
                </div>
              </div>
            )}
          </aside>
          <div data-reveal>
            <LeadForm
              t={t}
              locale={locale}
              type="dealer"
              id={FORM_ID}
              partnerTypes={p.types}
              partnerTypeLabel={p.typeLabel}
              fields={['region', 'company', 'message']}
            />
          </div>
        </div>
      </section>
    </>
  )
}
