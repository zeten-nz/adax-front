import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FormAside, Steps } from '@/components/Blocks'
import { CarSelector } from '@/components/CarSelector'
import { Icon, type IconName } from '@/components/Icon'
import { LeadForm } from '@/components/LeadForm'
import { Reveal } from '@/components/Reveal'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getCategoryCards, getSelectorCars } from '@/lib/data'
import { getSettings } from '@/lib/payload'

type Props = { params: Promise<{ locale: string }> }

const KIT_ICONS: Record<string, IconName> = {
  'elektron-bloklar': 'cpu',
  reduktorlar: 'gauge',
  forsunkalar: 'drop',
}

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
  const [cars, cats, s] = await Promise.all([getSelectorCars(locale), getCategoryCards(locale), getSettings(locale)])

  return (
    <>
      <Reveal />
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
          {cars.length > 0 ? (
            <CarSelector cars={cars} t={t} locale={locale} />
          ) : (
            <>
              <h2 className="h2" data-reveal>
                {t.extra.selStepsTitle}
              </h2>
              <Steps items={t.extra.selSteps} />
            </>
          )}
        </div>
      </section>

      {cats.length > 0 && (
        <section className="section section--alt">
          <div className="container">
            <div data-reveal>
              <h2 className="h2">{t.extra.kitTitle}</h2>
              <p className="section__sub">{t.extra.kitSub}</p>
            </div>
            <div className="kitmap">
              {cats.map((c, i) => (
                <Link
                  key={c.id}
                  href={`/${locale}/mahsulotlar?kategoriya=${c.slug}`}
                  className="kitmap__part"
                  data-reveal
                  style={{ ['--d' as string]: `${i * 140}ms` }}
                >
                  <span className="kitmap__img">
                    {c.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt={c.title} loading="lazy" />
                    )}
                    <span className="kitmap__badge">
                      <Icon name={KIT_ICONS[c.slug] ?? 'package'} size={20} />
                    </span>
                  </span>
                  <b>{c.title}</b>
                  <span className="kitmap__role">{t.extra.kitRoles[c.slug] ?? c.description}</span>
                  <span className="kitmap__more">
                    {t.extra.kitMore} <Icon name="arrow" size={16} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container cta-block">
          <FormAside
            title={cars.length ? t.extra.selFormTitle : t.form.installTitle}
            text={cars.length ? t.extra.selFormText : t.selector.noData}
            points={t.extra.installPoints}
            phone={s.phone}
            telegram={s.telegram}
            contactTitle={t.extra.contactDirect}
          />
          <div data-reveal>
            <LeadForm t={t} locale={locale} type="install" fields={['region', 'car']} />
          </div>
        </div>
      </section>
    </>
  )
}
