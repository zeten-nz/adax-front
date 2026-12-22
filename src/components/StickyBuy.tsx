'use client'

import { useEffect, useState } from 'react'
import { Icon } from '@/components/Icon'

type Props = {
  title: string
  price: string
  image?: string | null
  cta: string
  phone?: string | null
  telHref?: string
  /** Shu elementlardan biri ekranda bo'lsa, panel yashirinadi */
  hideWhen: string[]
  formId: string
}

/** Telefonda mahsulot sahifasining pastida turadigan "Narxni so'rash" paneli */
export function StickyBuy({ title, price, image, cta, phone, telHref, hideWhen, formId }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const els = hideWhen.map((s) => document.querySelector(s)).filter((e): e is Element => Boolean(e))
    const visible = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      setShow(visible.size === 0)
    })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [hideWhen])

  const go = () => {
    const form = document.getElementById(formId)
    form?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => form?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true }), 500)
  }

  return (
    <div className={`sticky-buy ${show ? 'is-shown' : ''}`} aria-hidden={!show}>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="sticky-buy__img" width={48} height={48} />
      )}
      <div className="sticky-buy__text">
        <b>{title}</b>
        <span>{price}</span>
      </div>
      {phone && telHref && (
        <a href={telHref} className="sticky-buy__call" aria-label={phone} tabIndex={show ? 0 : -1}>
          <Icon name="phone" size={20} />
        </a>
      )}
      <button type="button" className="btn btn--primary sticky-buy__btn" onClick={go} tabIndex={show ? 0 : -1}>
        {cta}
      </button>
    </div>
  )
}
