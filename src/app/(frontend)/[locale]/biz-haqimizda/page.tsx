import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getSettings, mediaUrl } from '@/lib/payload'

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
  const s = await getSettings(locale)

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

      <section className="section">
        <div className="container prose">
          {(paragraphs(s.aboutText).length ? paragraphs(s.aboutText) : [t.about.defaultText]).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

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
    </>
  )
}
