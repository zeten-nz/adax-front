import Link from 'next/link'
import { Icon, type IconName } from '@/components/Icon'
import { FormAside, IconCards } from '@/components/Blocks'
import { Reveal } from '@/components/Reveal'
import { notFound } from 'next/navigation'
import { Calculator } from '@/components/Calculator'
import { CarSelector } from '@/components/CarSelector'
import { ProductCard } from '@/components/ProductCard'
import { LeadForm } from '@/components/LeadForm'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getSelectorCars } from '@/lib/data'
import { getPayloadClient, getSettings, mediaUrl } from '@/lib/payload'

const WHY_ICONS: IconName[] = ['flag', 'package', 'pin', 'shield']

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const payload = await getPayloadClient()
  const s = await getSettings(locale)

  const [featured, categories, cars] = await Promise.all([
    payload.find({
      collection: 'products',
      locale,
      depth: 1,
      limit: 8,
      sort: 'order',
      where: { and: [{ published: { equals: true } }, { featured: { equals: true } }] },
    }),
    payload.find({ collection: 'categories', locale, depth: 1, limit: 20, sort: 'order' }),
    getSelectorCars(locale),
  ])

  const heroImg = mediaUrl(s.heroImage, 'large') ?? mediaUrl(featured.docs[0]?.images?.[0], 'large')

  return (
    <>
      <Reveal />
      {/* HERO */}
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <span className="eyebrow">{t.hero.eyebrow}</span>
            <h1>{s.heroTitle || t.hero.title}</h1>
            <p className="hero__lead">{s.heroSubtitle || t.hero.subtitle}</p>
            <div className="hero__cta">
              <Link href={`/${locale}/mahsulotlar`} className="btn btn--primary">
                {t.hero.ctaProducts}
              </Link>
              <Link href={`/${locale}/hamkorlik`} className="btn btn--ghost">
                {t.hero.ctaPartner}
              </Link>
            </div>
            <p className="hero__slogan">{t.slogan}</p>
          </div>
          {heroImg && (
            <div className="hero__visual">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroImg} alt="ADAX" />
            </div>
          )}
        </div>
        {s.stats && s.stats.length > 0 && (
          <div className="container stats">
            {s.stats.map((st) => (
              <div key={st.id} className="stats__item">
                <b>{st.value}</b>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* IKKI YO'L */}
      <section className="section">
        <div className="container paths">
          <Link href={`/${locale}/tanlash`} className="path path--owner">
            <span className="path__icon">
              <Icon name="car" size={30} />
            </span>
            <Icon name="car" className="path__bg" size={220} />
            <h2>{t.paths.ownerTitle}</h2>
            <p>{t.paths.ownerText}</p>
            <span className="path__cta">{t.paths.ownerCta} →</span>
          </Link>
          <Link href={`/${locale}/hamkorlik`} className="path path--partner">
            <span className="path__icon">
              <Icon name="warehouse" size={30} />
            </span>
            <Icon name="warehouse" className="path__bg" size={220} />
            <h2>{t.paths.partnerTitle}</h2>
            <p>{t.paths.partnerText}</p>
            <span className="path__cta">{t.paths.partnerCta} →</span>
          </Link>
        </div>
      </section>

      {/* KATEGORIYALAR + MAHSULOTLAR */}
      <section className="section section--alt">
        <div className="container">
          <div className="section__head">
            <h2 className="h2">{t.products.featured}</h2>
            <Link href={`/${locale}/mahsulotlar`} className="link">
              {t.products.viewAll} →
            </Link>
          </div>
          {categories.docs.length > 0 && (
            <div className="chips">
              {categories.docs.map((c) => (
                <Link key={c.id} href={`/${locale}/mahsulotlar?kategoriya=${c.slug}`} className="chip">
                  {c.title}
                </Link>
              ))}
            </div>
          )}
          <div className="grid grid--products">
            {featured.docs.map((p) => (
              <ProductCard key={p.id} p={p} t={t} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* NEGA ADAX */}
      <section className="section">
        <div className="container">
          <h2 className="h2" data-reveal>
            {t.why.title}
          </h2>
          <IconCards items={t.why.items.map((it, i) => ({ ...it, icon: WHY_ICONS[i % WHY_ICONS.length] }))} />
        </div>
      </section>

      {/* MASHINA BO'YICHA TANLASH */}
      {cars.length > 0 && (
        <section className="section section--alt" id="tanlash">
          <div className="container">
            <h2 className="h2">{t.selector.title}</h2>
            <p className="section__sub">{t.selector.subtitle}</p>
            <CarSelector cars={cars} t={t} locale={locale} compact />
          </div>
        </section>
      )}

      {/* KALKULYATOR */}
      <section className="section section--dark">
        <div className="container">
          <h2 className="h2">{t.calc.title}</h2>
          <p className="section__sub">{t.calc.subtitle}</p>
          <Calculator
            t={t}
            petrol={s.petrolPrice ?? 10000}
            methane={s.methanePrice ?? 4500}
            propane={s.propanePrice ?? 5000}
          />
        </div>
      </section>

      {/* ASLINI TEKSHIRISH */}
      <section className="section">
        <div className="container verify-teaser">
          <div>
            <h2 className="h2">{t.verify.title}</h2>
            <p className="section__sub">{t.verify.subtitle}</p>
          </div>
          <form action={`/${locale}/tekshirish`} className="verify-form">
            <input name="s" placeholder={t.verify.placeholder} required aria-label={t.verify.placeholder} />
            <button className="btn btn--primary">{t.verify.button}</button>
          </form>
        </div>
      </section>

      {/* O'RNATISHGA YOZILISH */}
      <section className="section section--alt">
        <div className="container cta-block">
          <FormAside
            title={t.form.installTitle}
            text={t.form.installText}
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
