import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Icon, type IconName } from '@/components/Icon'
import { LeadForm } from '@/components/LeadForm'
import { Reveal } from '@/components/Reveal'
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
    s.phone && { icon: 'phone', k: t.contacts.phone, v: s.phone, href: telHref(s.phone) },
    s.phone2 && { icon: 'phone', k: t.contacts.phone, v: s.phone2, href: telHref(s.phone2) },
    s.telegram && { icon: 'send', k: 'Telegram', v: s.telegram.replace(/^https?:\/\/t\.me\//, '@'), href: s.telegram },
    s.email && { icon: 'mail', k: t.contacts.email, v: s.email, href: `mailto:${s.email}` },
    s.address && { icon: 'pin', k: t.contacts.address, v: s.address, href: s.mapUrl ?? undefined },
    s.workHours && { icon: 'clock', k: t.contacts.hours, v: s.workHours },
  ].filter(Boolean) as { icon: IconName; k: string; v: string; href?: string }[]

  const help: { icon: IconName; href: string }[] = [
    { icon: 'users', href: `/${locale}/hamkorlik` },
    { icon: 'shield', href: `/${locale}/tekshirish` },
    { icon: 'pin', href: `/${locale}/servis` },
  ]

  return (
    <>
      <Reveal />
      <section className="page-head">
        <div className="container">
          <h1>{t.contacts.title}</h1>
          <p>{t.extra.replyNote}</p>
        </div>
      </section>
      <section className="section">
        <div className="container cta-block">
          <div className="contacts-side" data-reveal>
            {items.length > 0 ? (
              <div className="ccards">
                {items.map((it, i) => {
                  const body = (
                    <>
                      <span className="ccard__icon">
                        <Icon name={it.icon} size={22} />
                      </span>
                      <span className="ccard__body">
                        <small>{it.k}</small>
                        <b>{it.v}</b>
                      </span>
                    </>
                  )
                  return it.href ? (
                    <a
                      key={i}
                      href={it.href}
                      className="ccard"
                      target={it.href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                    >
                      {body}
                    </a>
                  ) : (
                    <div key={i} className="ccard">
                      {body}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="ccards-empty">
                <span className="ccard__icon">
                  <Icon name="message" size={22} />
                </span>
                <p>{t.extra.contactsEmpty}</p>
              </div>
            )}

            <h3 className="partner-aside__h">{t.extra.helpTitle}</h3>
            <div className="helps">
              {help.map((h, i) => (
                <Link key={h.href} href={h.href} className="help">
                  <span className="help__icon">
                    <Icon name={h.icon} size={20} />
                  </span>
                  <span>
                    <b>{t.extra.help[i].t}</b>
                    <small>{t.extra.help[i].d}</small>
                  </span>
                  <Icon name="arrow" size={18} className="help__go" />
                </Link>
              ))}
            </div>
          </div>
          <div data-reveal>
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
