import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getPayloadClient, mediaUrl } from '@/lib/payload'
import { VerifyStage } from '@/components/VerifyStage'

// Fonidan ajratilgan (shaffof) mahsulot rasmlari: soya effekti shular bilan eng chiroyli chiqadi.
const CUTOUTS: Record<string, string> = {
  'adax-r10-cng-reduktor': '/verify/ar10.webp',
}
const DEFAULT_CUTOUT = CUTOUTS['adax-r10-cng-reduktor']

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ s?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDict(locale)
  // Seriya raqamli sahifalar qidiruv tizimiga tushmasin
  return { title: t.verify.title, robots: { index: false } }
}

/**
 * Asl mahsulotni tekshirish. QR kod shu sahifaga olib keladi: /uz/tekshirish?s=ADAX-000123
 * Seriya raqamlari bazasi ommaga yopiq: bu yerda server tomonida qidiriladi va
 * faqat kerakli ma'lumot ko'rsatiladi.
 */
export default async function Verify({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const raw = (await searchParams).s ?? ''
  const serial = raw.trim().toUpperCase().slice(0, 64)

  let result:
    | { kind: 'ok'; product: string; productSlug?: string | null; produced?: string; months?: number; until?: Date; image?: string | null; flat?: boolean }
    | { kind: 'blocked' }
    | { kind: 'notfound' }
    | { kind: 'invalid' }
    | null = null

  // Kod formati: kamida 8 belgi, harf va raqam aralash. Bunday bo'lmasa bazaga murojaat qilmaymiz.
  const validFormat = /^(?=.*\d)(?=.*[A-Z])[A-Z0-9-]{8,64}$/.test(serial)

  if (serial && !validFormat) {
    result = { kind: 'invalid' }
  } else if (serial) {
    const payload = await getPayloadClient()
    const found = await payload.find({
      collection: 'serials',
      locale,
      depth: 2,
      limit: 1,
      overrideAccess: true,
      where: { serial: { equals: serial } },
    })
    const doc = found.docs[0]
    if (!doc) {
      result = { kind: 'notfound' }
    } else {
      // Tekshirishlar sonini oshiramiz (qalbaki raqamlar ko'p tekshirilsa, admin ko'radi).
      // Bu faqat ma'lumot uchun hisoblagich: xavfsizlik qarorlari unga bog'liq emas.
      // Raqamlarni terib chiqish (enumeration) nginx'dagi limit_req bilan cheklanadi (deploy/nginx.conf).
      await payload.update({
        collection: 'serials',
        id: doc.id,
        overrideAccess: true,
        data: { checks: (doc.checks ?? 0) + 1 },
      })
      if (doc.status === 'blocked') {
        result = { kind: 'blocked' }
      } else {
        const product = typeof doc.product === 'object' ? doc.product : null
        let until: Date | undefined
        if (doc.productionDate && doc.warrantyMonths) {
          until = new Date(doc.productionDate)
          until.setMonth(until.getMonth() + doc.warrantyMonths)
        }
        const slug = product?.slug ?? ''
        const cut = CUTOUTS[slug]
        const firstImg = product?.images?.[0]
        result = {
          kind: 'ok',
          image: cut ?? mediaUrl(typeof firstImg === 'object' ? firstImg : null, 'large') ?? DEFAULT_CUTOUT,
          flat: !cut && !!firstImg,
          product: product?.title ?? '',
          productSlug: product?.slug,
          produced: doc.productionDate ?? undefined,
          months: doc.warrantyMonths ?? undefined,
          until,
        }
      }
    }
  }

  const fmtDate = (d: string | Date) =>
    new Date(d).toLocaleDateString(locale === 'uz' ? 'uz-UZ' : 'ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{t.verify.title}</h1>
          <p>{t.verify.subtitle}</p>
        </div>
      </section>
      <section className="section verify-section">
        <div className="container verify verify--stage">
          <VerifyStage
            kind={
              !result || result.kind === 'invalid' ? 'idle' : result.kind
            }
            image={result?.kind === 'ok' && result.image ? result.image : DEFAULT_CUTOUT}
            flat={result?.kind === 'ok' && result.flat}
            alt={result?.kind === 'ok' ? result.product : 'ADAX'}
            labels={{
              idleHint: t.verify.idleHint,
              seal: t.verify.seal,
              idleHintHidden: result?.kind === 'invalid',
              stamp: result?.kind === 'blocked' ? t.verify.stampBlocked : t.verify.stampNotFound,
              stampSub: result?.kind === 'blocked' ? t.verify.stampBlockedSub : t.verify.stampNotFoundSub,
            }}
          />
          <div className="verify__side">
          <form className="verify-form verify-form--big" action={`/${locale}/tekshirish`}>
            <input
              name="s"
              defaultValue={serial}
              placeholder={t.verify.placeholder}
              required
              autoFocus={!result || result.kind === 'notfound' || result.kind === 'invalid'}
              aria-label={t.verify.placeholder}
            />
            <button className="btn btn--primary">{t.verify.button}</button>
          </form>

          {result?.kind === 'ok' && (
            <div className="verdict verdict--anim verdict--ok" role="status">
              <div className="verdict__icon">✓</div>
              <div>
                <h2>{t.verify.okTitle}</h2>
                <p>{t.verify.okText}</p>
                <dl>
                  <dt>№</dt>
                  <dd>{serial}</dd>
                  {result.product && (
                    <>
                      <dt>{t.verify.product}</dt>
                      <dd>
                        {result.productSlug ? (
                          <Link className="link" href={`/${locale}/mahsulotlar/${result.productSlug}`}>
                            {result.product}
                          </Link>
                        ) : (
                          result.product
                        )}
                      </dd>
                    </>
                  )}
                  {result.produced && (
                    <>
                      <dt>{t.verify.produced}</dt>
                      <dd>{fmtDate(result.produced)}</dd>
                    </>
                  )}
                  {result.months ? (
                    <>
                      <dt>{t.verify.warranty}</dt>
                      <dd>
                        {result.months} {t.verify.months}
                      </dd>
                    </>
                  ) : null}
                  {result.until && (
                    <>
                      <dt>{t.verify.warrantyUntil}</dt>
                      <dd>
                        {fmtDate(result.until)} ·{' '}
                        <b className={result.until > new Date() ? 'ok' : 'bad'}>
                          {result.until > new Date() ? t.verify.warrantyActive : t.verify.warrantyExpired}
                        </b>
                      </dd>
                    </>
                  )}
                </dl>
              </div>
            </div>
          )}

          {result?.kind === 'blocked' && (
            <div className="verdict verdict--anim verdict--bad" role="alert">
              <div className="verdict__icon">!</div>
              <div>
                <h2>{t.verify.blockedTitle}</h2>
                <p>{t.verify.blockedText}</p>
                <Link href={`/${locale}/kontaktlar`} className="btn btn--primary">
                  {t.verify.report}
                </Link>
              </div>
            </div>
          )}

          {result?.kind === 'notfound' && (
            <div className="verdict verdict--anim verdict--warn" role="alert">
              <div className="verdict__icon">?</div>
              <div>
                <h2>{t.verify.notFoundTitle}</h2>
                <p>{t.verify.notFoundText}</p>
                <Link href={`/${locale}/kontaktlar`} className="btn btn--primary">
                  {t.verify.report}
                </Link>
              </div>
            </div>
          )}

          {result?.kind === 'invalid' && (
            <div className="verdict verdict--warn verdict--quick" role="alert">
              <div className="verdict__icon">!</div>
              <div>
                <h2>{t.verify.invalidTitle}</h2>
                <p>{t.verify.invalidText}</p>
              </div>
            </div>
          )}
          </div>
        </div>
      </section>
    </>
  )
}
