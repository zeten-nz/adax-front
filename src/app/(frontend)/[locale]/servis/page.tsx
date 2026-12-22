import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FormAside } from '@/components/Blocks'
import { LeadForm } from '@/components/LeadForm'
import { RegionMap } from '@/components/RegionMap'
import { Reveal } from '@/components/Reveal'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getPayloadClient, getSettings, telHref } from '@/lib/payload'
import { REGIONS, regionName } from '@/lib/regions'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ viloyat?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  return { title: t.service.title, description: t.service.subtitle }
}

export default async function Service({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const { viloyat } = await searchParams
  const region = REGIONS.find((r) => r.value === viloyat)?.value

  const payload = await getPayloadClient()
  const settings = await getSettings(locale)
  const all = await payload.find({
    collection: 'service-centers',
    locale,
    limit: 1000,
    depth: 0,
    where: { published: { equals: true } },
    sort: 'region',
  })
  const counts = new Map<string, number>()
  for (const c of all.docs) counts.set(c.region, (counts.get(c.region) ?? 0) + 1)
  const list = region ? all.docs.filter((c) => c.region === region) : all.docs

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{t.service.title}</h1>
          <p>{t.service.subtitle}</p>
        </div>
      </section>
      <Reveal />
      <section className="section section--alt">
        <div className="container map-block">
          <div data-reveal>
            <h2 className="h2">{t.extra.serviceMapTitle}</h2>
            <p className="section__sub">{t.extra.serviceMapSub}</p>
          </div>
          <div data-reveal>
            <RegionMap
              locale={locale}
              counts={Object.fromEntries(counts)}
              formId="service-form"
              centers={all.docs.map((c) => ({
                id: c.id,
                region: c.region,
                name: c.name,
                city: c.city,
                address: c.address,
                phone: c.phone,
                mapUrl: c.mapUrl,
              }))}
              onMapLabel={t.service.onMap}
              labels={{
                has: t.extra.serviceHas,
                emptyTitle: t.extra.serviceEmptyTitle,
                emptyText: t.extra.serviceEmptyText,
                hasText: t.extra.serviceHasText,
                pick: t.partners.mapPick,
                cta: t.extra.serviceCta,
                legendHas: t.extra.serviceLegendHas,
                legendEmpty: t.extra.serviceLegendEmpty,
              }}
            />
          </div>
        </div>
      </section>

      {all.docs.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="chips">
              <Link href={`/${locale}/servis`} className={`chip ${!region ? 'is-active' : ''}`}>
                {t.service.allRegions} · {all.docs.length}
              </Link>
              {REGIONS.filter((r) => counts.has(r.value)).map((r) => (
                <Link
                  key={r.value}
                  href={`/${locale}/servis?viloyat=${r.value}`}
                  className={`chip ${region === r.value ? 'is-active' : ''}`}
                >
                  {r[locale]} · {counts.get(r.value)}
                </Link>
              ))}
            </div>
            <div className="grid grid--3">
              {list.map((c) => (
                <article key={c.id} className="center">
                  <span className="pcard__cat">
                    {regionName(c.region, locale)}
                    {c.city ? `, ${c.city}` : ''}
                  </span>
                  <h3>{c.name}</h3>
                  {c.address && <p>{c.address}</p>}
                  {c.hours && <p className="muted">{c.hours}</p>}
                  <div className="center__links">
                    {c.phone && (
                      <a href={telHref(c.phone)} className="link">
                        {c.phone}
                      </a>
                    )}
                    {c.mapUrl && (
                      <a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className="link">
                        {t.service.onMap} ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container cta-block">
          <FormAside
            title={t.extra.serviceFormTitle}
            text={all.docs.length ? t.form.installText : t.service.empty}
            points={t.extra.installPoints}
            phone={settings.phone}
            telegram={settings.telegram}
            contactTitle={t.extra.contactDirect}
          />
          <div data-reveal>
            <LeadForm t={t} locale={locale} type="install" id="service-form" fields={['region', 'car']} />
          </div>
        </div>
      </section>
    </>
  )
}
