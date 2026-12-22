import Link from 'next/link'
import type { Dict } from '@/i18n/dict'
import type { Locale } from '@/i18n/config'
import type { SiteSetting } from '@/payload-types'
import { telHref } from '@/lib/payload'
import { Icon } from '@/components/Icon'

export function Footer({ locale, t, s }: { locale: Locale; t: Dict; s: SiteSetting }) {
  const year = new Date().getFullYear()
  const hasContacts = Boolean(s.phone || s.email || s.address || s.workHours || s.telegram || s.instagram || s.youtube)
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/adax-logo.png" alt="ADAX" className="footer__logo" width={140} height={21} />
          <p className="footer__slogan">{t.slogan}</p>
          <p className="footer__made">{t.footer.made}</p>
        </div>
        <div>
          <h4>{t.nav.products}</h4>
          <Link href={`/${locale}/mahsulotlar`}>{t.products.viewAll}</Link>
          <Link href={`/${locale}/tanlash`}>{t.nav.selector}</Link>
          <Link href={`/${locale}/tekshirish`}>{t.nav.verify}</Link>
        </div>
        <div>
          <h4>ADAX</h4>
          <Link href={`/${locale}/biz-haqimizda`}>{t.nav.about}</Link>
          <Link href={`/${locale}/hamkorlik`}>{t.nav.partners}</Link>
          <Link href={`/${locale}/servis`}>{t.nav.service}</Link>
          <Link href={`/${locale}/kontaktlar`}>{t.nav.contacts}</Link>
        </div>
        <div>
          <h4>{t.nav.contacts}</h4>
          {!hasContacts && (
            <>
              <span className="footer__ask">{t.extra.footerAsk}</span>
              <Link href={`/${locale}/kontaktlar`} className="footer__cta">
                {t.extra.footerWrite} <Icon name="arrow" size={16} />
              </Link>
              <Link href={`/${locale}/tekshirish`}>{t.nav.verify}</Link>
            </>
          )}
          {s.phone && <a href={telHref(s.phone)}>{s.phone}</a>}
          {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
          {s.address && <span>{s.address}</span>}
          {s.workHours && <span>{s.workHours}</span>}
          <div className="footer__social">
            {s.telegram && <a href={s.telegram} target="_blank" rel="noopener noreferrer">Telegram</a>}
            {s.instagram && <a href={s.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
            {s.youtube && <a href={s.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>}
          </div>
        </div>
      </div>
      <div className="container footer__bottom">
        © {year} ADAX. {t.footer.rights}
      </div>
    </footer>
  )
}
