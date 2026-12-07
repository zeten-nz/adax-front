import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LeadForm } from '@/components/LeadForm'
import { isLocale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { getSettings, telHref } from '@/lib/payload'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ car?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: getDict(locale).contacts.title }
}

export default async function Contacts({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const s = await getSettings(locale)
  const car = ((await searchParams).car ?? '').slice(0, 200)

  const items = [
    s.phone && { k: t.contacts.phone, v: s.phone, href: telHref(s.phone) },
    s.phone2 && { k: t.contacts.phone, v: s.phone2, href: telHref(s.phone2) },
    s.email && { k: t.contacts.email, v: s.email, href: `mailto:${s.email}` },
    s.telegram && { k: 'Telegram', v: s.telegram.replace(/^https?:\/\/t\.me\//, '@'), href: s.telegram },
    s.address && { k: t.contacts.address, v: s.address, href: s.mapUrl ?? undefined },
    s.workHours && { k: t.contacts.hours, v: s.workHours },
  ].filter(Boolean) as { k: string; v: string; href?: string }[]

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{t.contacts.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className="container cta-block">
          <div className="contacts">
            {items.map((it, i) => (
              <div key={i} className="contacts__item">
                <span>{it.k}</span>
                {it.href ? (
                  <a href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                    {it.v}
                  </a>
                ) : (
                  <b>{it.v}</b>
                )}
              </div>
            ))}
          </div>
          <div>
            <h2 className="h3">{car ? t.form.installTitle : t.contacts.write}</h2>
            <LeadForm
              t={t}
              locale={locale}
              type={car ? 'install' : 'contact'}
              fields={car ? ['region', 'car', 'message'] : ['region', 'message']}
              defaultCar={car || undefined}
            />
          </div>
        </div>
      </section>
    </>
  )
}
