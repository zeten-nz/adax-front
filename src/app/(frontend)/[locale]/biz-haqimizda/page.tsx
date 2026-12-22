import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import Link from 'next/link'
import { IconCards } from '@/components/Blocks'
import { Icon, type IconName } from '@/components/Icon'
import { Reveal } from '@/components/Reveal'
import { getCategoryCards } from '@/lib/data'
import { getSettings, mediaUrl } from '@/lib/payload'

const VALUE_ICONS: IconName[] = ['flag', 'package', 'pin', 'shield']

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).about.title }
}

const paragraphs = (s?: string | null) => (s ? s.split(/\n{2,}/).filter(Boolean) : [])

export default async function About({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const [s, cats] = await Promise.all([getSettings(locale), getCategoryCards(locale)])

  const productionImages = (s.productionImages ?? [])
    .map((m) => ({ src: mediaUrl(m, 'large'), alt: typeof m === 'object' ? m.alt : '' }))
    .filter((x): x is { src: string; alt: string } => Boolean(x.src))

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{t.about.title}</h1>
          <p>{t.slogan}</p>
        </div>
      </section>

      <Reveal />
      <section className="section">
        <div className="container about-intro">
          <div data-reveal>
            <span className="eyebrow eyebrow--dark">{t.hero.eyebrow}</span>
            <div className="prose about-intro__text">
              {(paragraphs(s.aboutText).length ? paragraphs(s.aboutText) : [t.about.defaultText]).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <p className="about-intro__slogan">{t.slogan}</p>
          </div>
          <div className="about-intro__visual" data-reveal style={{ ['--d' as string]: '150ms' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/verify/ar10.webp" alt="ADAX R10" width={900} height={701} />
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <h2 className="h2" data-reveal>
            {t.extra.aboutValuesTitle}
          </h2>
          <IconCards items={t.why.items.map((it, i) => ({ ...it, icon: VALUE_ICONS[i % VALUE_ICONS.length] }))} />
        </div>
      </section>

      {cats.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section__head" data-reveal>
              <h2 className="h2">{t.extra.aboutLinesTitle}</h2>
              <Link href={`/${locale}/mahsulotlar`} className="link">
                {t.extra.aboutLinesMore} →
              </Link>
            </div>
            <div className="grid grid--3 lines">
              {cats.map((c, i) => (
                <Link
                  key={c.id}
                  href={`/${locale}/mahsulotlar?kategoriya=${c.slug}`}
                  className="line-card"
                  data-reveal
                  style={{ ['--d' as string]: `${i * 100}ms` }}
                >
                  <span className="line-card__img">
                    {c.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt={c.title} loading="lazy" />
                    )}
                  </span>
                  <span className="line-card__body">
                    <b>{c.title}</b>
                    <span>{c.description || t.extra.kitRoles[c.slug] || ''}</span>
                  </span>
                  <span className="line-card__go" aria-hidden="true">
                    <Icon name="arrow" size={18} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {(s.productionText || productionImages.length > 0) && (
        <section className="section section--alt">
          <div className="container">
            <h2 className="h2">{t.about.production}</h2>
            <div className="prose">
              {paragraphs(s.productionText).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {productionImages.length > 0 && (
              <div className="grid grid--3 photos">
                {productionImages.map((im) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={im.src} src={im.src} alt={im.alt} loading="lazy" />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {s.certificates && s.certificates.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="h2">{t.about.certificates}</h2>
            <div className="grid grid--4">
              {s.certificates.map((c) => {
                const url = mediaUrl(c.file)
                const thumb = mediaUrl(c.file, 'thumb')
                const isPdf = typeof c.file === 'object' && c.file?.mimeType === 'application/pdf'
                return (
                  <a key={c.id} href={url ?? '#'} target="_blank" rel="noopener noreferrer" className="cert">
                    {!isPdf && thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt={c.title} loading="lazy" />
                    ) : (
                      <span className="cert__pdf">PDF</span>
                    )}
                    <span>{c.title}</span>
                  </a>
                )
              })}
            </div>
          </div>
        </section>
      )}
      <section className="section">
        <div className="container">
          <div className="cta-band" data-reveal>
            <div>
              <h2>{t.extra.aboutCtaTitle}</h2>
              <p>{t.extra.aboutCtaText}</p>
            </div>
            <div className="cta-band__btns">
              <Link href={`/${locale}/tanlash`} className="btn btn--primary">
                {t.paths.ownerCta}
              </Link>
              <Link href={`/${locale}/hamkorlik`} className="btn btn--ghost">
                {t.paths.partnerCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
