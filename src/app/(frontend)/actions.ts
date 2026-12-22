'use server'

import { getPayloadClient } from '@/lib/payload'
import { REGIONS } from '@/lib/regions'

export type LeadState = {
  status: 'idle' | 'ok' | 'error'
  field?: 'name' | 'phone'
  /** Xatolikda kiritilgan qiymatlar qaytariladi (forma tozalanib ketmasligi uchun) */
  values?: Record<string, string>
}

const TYPES = ['install', 'dealer', 'price', 'contact'] as const

// Hamkorlik formasidagi 'Siz kimsiz?' tanlovi (admin va Telegram uchun matn)
const PARTNER_TYPES: Record<string, string> = {
  servis: 'Servis / ustanovkachi',
  dokon: "Ehtiyot qism do'koni",
  ulgurji: 'Ulgurji / viloyat dileri',
}
type LeadType = (typeof TYPES)[number]

const str = (fd: FormData, key: string, max: number) =>
  String(fd.get(key) ?? '')
    .trim()
    .slice(0, max)

/** Saytdagi barcha formalar shu funksiya orqali arizani bazaga yozadi (va Telegramga yuboradi) */
export async function submitLead(_prev: LeadState, fd: FormData): Promise<LeadState> {
  // Spam botlar uchun yashirin maydon: odam uni to'ldirmaydi
  if (str(fd, 'website', 100)) return { status: 'ok' }

  const type = str(fd, 'type', 20) as LeadType
  const name = str(fd, 'name', 120)
  const phone = str(fd, 'phone', 40)
  const digits = phone.replace(/\D/g, '')

  const region = str(fd, 'region', 40)
  const values = {
    name,
    phone,
    region,
    company: str(fd, 'company', 200),
    car: str(fd, 'car', 200),
    message: str(fd, 'message', 2000),
    partnerType: str(fd, 'partnerType', 20),
  }

  if (!TYPES.includes(type)) return { status: 'error', values }
  if (name.length < 2) return { status: 'error', field: 'name', values }
  if (digits.length < 9 || digits.length > 15) return { status: 'error', field: 'phone', values }

  const productRaw = Number(str(fd, 'product', 12))
  const locale = str(fd, 'locale', 2) === 'ru' ? 'ru' : 'uz'

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        type,
        name,
        phone,
        region: REGIONS.some((r) => r.value === region) ? region : undefined,
        company: values.company || undefined,
        car: values.car || undefined,
        message:
          [PARTNER_TYPES[values.partnerType] && `Hamkor turi: ${PARTNER_TYPES[values.partnerType]}`, values.message]
            .filter(Boolean)
            .join('\n') || undefined,
        product: Number.isInteger(productRaw) && productRaw > 0 ? productRaw : undefined,
        locale,
      },
    })
    return { status: 'ok' }
  } catch (e) {
    console.error('Lead save failed', e)
    return { status: 'error', values }
  }
}
