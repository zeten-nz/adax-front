/**
 * Boshlang'ich ma'lumotlar: admin, kategoriyalar, mahsulotlar (seed-assets/ rasmlari bilan),
 * namuna mashinalar (e'lon qilinmagan), test seriya raqamlari.
 *
 * Ishga tushirish:  npm run seed
 * Qayta ishga tushirsangiz, mavjud ma'lumotlarni takrorlamaydi.
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

const payload = await getPayload({ config })
const PHOTOS = path.resolve(process.cwd(), 'seed-assets')

const exists = async (collection: 'categories' | 'products' | 'cars' | 'serials', field: string, value: string) =>
  (await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, depth: 0, overrideAccess: true }))
    .docs[0]

// ---------- Admin ----------
const email = process.env.SEED_ADMIN_EMAIL
const password = process.env.SEED_ADMIN_PASSWORD
if (email && password) {
  const users = await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
  if (!users.totalDocs) {
    await payload.create({ collection: 'users', overrideAccess: true, data: { email, password, name: 'Admin' } })
    payload.logger.info(`Admin yaratildi: ${email}`)
  }
}

// ---------- Rasmlar ----------
const mediaCache = new Map<string, number>()
async function upload(file: string, altUz: string, altRu: string): Promise<number | undefined> {
  const full = path.join(PHOTOS, file)
  if (!fs.existsSync(full)) {
    payload.logger.warn(`Rasm topilmadi: ${full}`)
    return undefined
  }
  if (mediaCache.has(file)) return mediaCache.get(file)
  const doc = await payload.create({
    collection: 'media',
    overrideAccess: true,
    locale: 'uz',
    data: { alt: altUz },
    filePath: full,
  })
  await payload.update({ collection: 'media', id: doc.id, locale: 'ru', overrideAccess: true, data: { alt: altRu } })
  mediaCache.set(file, doc.id)
  return doc.id
}

// ---------- Kategoriyalar ----------
const categories = [
  {
    slug: 'elektron-bloklar',
    uz: { title: 'Elektron boshqaruv bloklari', description: "Metan va propan tizimlari uchun ketma-ket purkash (sequential) ECU bloklari." },
    ru: { title: 'Электронные блоки управления', description: 'Блоки ECU последовательного впрыска для систем на метане и пропане.' },
  },
  {
    slug: 'reduktorlar',
    uz: { title: 'Reduktorlar', description: 'Gaz bosimini pasaytiruvchi reduktorlar.' },
    ru: { title: 'Редукторы', description: 'Редукторы для понижения давления газа.' },
  },
  {
    slug: 'forsunkalar',
    uz: { title: 'Forsunka rampalari', description: 'Gaz forsunkalari rampalari.' },
    ru: { title: 'Рампы форсунок', description: 'Рампы газовых форсунок.' },
  },
]

const catIds: Record<string, number> = {}
for (const [i, c] of categories.entries()) {
  const found = await exists('categories', 'slug', c.slug)
  if (found) {
    catIds[c.slug] = found.id as number
    continue
  }
  const doc = await payload.create({
    collection: 'categories',
    overrideAccess: true,
    locale: 'uz',
    data: { ...c.uz, slug: c.slug, order: i },
  })
  await payload.update({ collection: 'categories', id: doc.id, locale: 'ru', overrideAccess: true, data: c.ru })
  catIds[c.slug] = doc.id
}

// ---------- Mahsulotlar ----------
// Xususiyatlarga faqat mahsulot yorlig'ida ko'rinib turgan ma'lumotlar yozildi.
// To'liq texnik ma'lumotlarni admin paneldan to'ldiring.
type Spec = { uz: [string, string]; ru: [string, string] }
type Seed = {
  slug: string
  sku: string
  cat: string
  photo: string
  gas: ('cng' | 'lpg')[]
  featured: boolean
  uz: { title: string; summary: string }
  ru: { title: string; summary: string }
  specs: Spec[]
}

const products: Seed[] = [
  {
    slug: 'octron-pro-mp48-obd',
    sku: 'Octron-PRO MP48 OBD',
    cat: 'elektron-bloklar',
    photo: 'photo_2026-12-07_07-30-21.jpg',
    gas: ['cng', 'lpg'],
    featured: true,
    uz: { title: 'Octron-PRO MP48 OBD', summary: 'LPG/CNG ketma-ket purkash tizimi uchun OBD qo\'llab-quvvatlovchi elektron boshqaruv bloki.' },
    ru: { title: 'Octron-PRO MP48 OBD', summary: 'Электронный блок управления с поддержкой OBD для систем последовательного впрыска LPG/CNG.' },
    specs: [
      { uz: ['Tizim turi', 'LPG/CNG sequential'], ru: ['Тип системы', 'LPG/CNG sequential'] },
      { uz: ['OBD', 'Bor'], ru: ['OBD', 'Есть'] },
      { uz: ['Kuchlanish', '12 V'], ru: ['Напряжение', '12 В'] },
      { uz: ['Gomologatsiya', 'E8 · 67R-01 · 10R-03'], ru: ['Омологация', 'E8 · 67R-01 · 10R-03'] },
    ],
  },
  {
    slug: 'dynex-48',
    sku: 'DyneX 48',
    cat: 'elektron-bloklar',
    photo: 'photo_2026-12-07_07-30-28.jpg',
    gas: ['cng', 'lpg'],
    featured: false,
    uz: { title: 'DyneX 48', summary: 'LPG/CNG ketma-ket purkash tizimi uchun elektron boshqaruv bloki.' },
    ru: { title: 'DyneX 48', summary: 'Электронный блок управления для систем последовательного впрыска LPG/CNG.' },
    specs: [
      { uz: ['Tizim turi', 'LPG/CNG sequential'], ru: ['Тип системы', 'LPG/CNG sequential'] },
      { uz: ['Gomologatsiya', 'E8 · 67R-01'], ru: ['Омологация', 'E8 · 67R-01'] },
    ],
  },
  {
    slug: 'uztronic-obd',
    sku: 'UZtronic OBD 4 CYL',
    cat: 'elektron-bloklar',
    photo: 'photo_2026-12-07_07-29-52.jpg',
    gas: ['cng', 'lpg'],
    featured: true,
    uz: { title: 'UZtronic OBD', summary: '4 silindrli dvigatellar uchun OBD qo\'llab-quvvatlovchi boshqaruv bloki. Namlikdan himoyalangan korpus.' },
    ru: { title: 'UZtronic OBD', summary: 'Блок управления с поддержкой OBD для 4-цилиндровых двигателей. Влагозащищённый корпус.' },
    specs: [
      { uz: ['Silindrlar soni', '4'], ru: ['Количество цилиндров', '4'] },
      { uz: ['OBD', 'Bor'], ru: ['OBD', 'Есть'] },
      { uz: ['Korpus', 'Gidrofob, namlikdan himoyalangan'], ru: ['Корпус', 'Гидрофобный, влагозащищённый'] },
      { uz: ['Gomologatsiya', 'E8 · 67R-01 · 110R'], ru: ['Омологация', 'E8 · 67R-01 · 110R'] },
    ],
  },
  {
    slug: 'uztronic',
    sku: 'UZtronic 4 CYL',
    cat: 'elektron-bloklar',
    photo: 'photo_2026-12-07_07-30-08.jpg',
    gas: ['cng', 'lpg'],
    featured: false,
    uz: { title: 'UZtronic', summary: '4 silindrli dvigatellar uchun boshqaruv bloki. Namlikdan himoyalangan korpus.' },
    ru: { title: 'UZtronic', summary: 'Блок управления для 4-цилиндровых двигателей. Влагозащищённый корпус.' },
    specs: [
      { uz: ['Silindrlar soni', '4'], ru: ['Количество цилиндров', '4'] },
      { uz: ['Korpus', 'Gidrofob, namlikdan himoyalangan'], ru: ['Корпус', 'Гидрофобный, влагозащищённый'] },
      { uz: ['Gomologatsiya', 'E8 · 67R-01 · 110R'], ru: ['Омологация', 'E8 · 67R-01 · 110R'] },
    ],
  },
  {
    slug: 'adax-r10-cng-reduktor',
    sku: 'Adax R10',
    cat: 'reduktorlar',
    photo: 'photo_2026-12-07_07-30-23.jpg',
    gas: ['cng'],
    featured: true,
    uz: { title: 'Adax R10 metan reduktori', summary: 'Elektromagnit klapanli CNG reduktor. Mahkamlash kronshteyni va boltlar komplektda.' },
    ru: { title: 'Редуктор метана Adax R10', summary: 'Редуктор CNG с электромагнитным клапаном. Кронштейн и крепёж в комплекте.' },
    specs: [
      { uz: ['Gaz turi', 'Metan (CNG)'], ru: ['Тип газа', 'Метан (CNG)'] },
      { uz: ['Standart', 'ECE R110'], ru: ['Стандарт', 'ECE R110'] },
      { uz: ['Komplektda', 'Kronshteyn, boltlar, ulagich'], ru: ['В комплекте', 'Кронштейн, болты, разъём'] },
    ],
  },
  {
    slug: 'jy03-cng-reduktor',
    sku: 'JY03',
    cat: 'reduktorlar',
    photo: 'photo_2026-12-07_07-30-12.jpg',
    gas: ['cng'],
    featured: false,
    uz: { title: 'JY03 metan reduktori', summary: 'Ixcham CNG reduktor.' },
    ru: { title: 'Редуктор метана JY03', summary: 'Компактный редуктор CNG.' },
    specs: [
      { uz: ['Gaz turi', 'Metan (CNG)'], ru: ['Тип газа', 'Метан (CNG)'] },
      { uz: ['Standart', 'ECE R110'], ru: ['Стандарт', 'ECE R110'] },
    ],
  },
  {
    slug: 'forsunka-rampasi-4',
    sku: 'Injector Rail 4',
    cat: 'forsunkalar',
    photo: 'photo_2026-12-07_07-30-26.jpg',
    gas: ['cng', 'lpg'],
    featured: true,
    uz: { title: 'Forsunka rampasi, 4 silindr', summary: '4 silindrli dvigatellar uchun gaz forsunkalari rampasi.' },
    ru: { title: 'Рампа форсунок, 4 цилиндра', summary: 'Рампа газовых форсунок для 4-цилиндровых двигателей.' },
    specs: [{ uz: ['Silindrlar soni', '4'], ru: ['Количество цилиндров', '4'] }],
  },
]

const productIds: Record<string, number> = {}
for (const [i, p] of products.entries()) {
  const found = await exists('products', 'slug', p.slug)
  if (found) {
    productIds[p.slug] = found.id as number
    continue
  }
  const img = await upload(p.photo, `ADAX ${p.uz.title}`, `ADAX ${p.ru.title}`)
  const doc = await payload.create({
    collection: 'products',
    overrideAccess: true,
    locale: 'uz',
    data: {
      ...p.uz,
      slug: p.slug,
      sku: p.sku,
      category: catIds[p.cat],
      gasType: p.gas,
      featured: p.featured,
      images: img ? [img] : [],
      specs: p.specs.map((s) => ({ label: s.uz[0], value: s.uz[1] })),
      showPrice: false,
      inStock: true,
      published: true,
      order: i,
    },
  })
  // Ruscha tarjima: massiv elementlari id bo'yicha moslanadi
  await payload.update({
    collection: 'products',
    id: doc.id,
    locale: 'ru',
    overrideAccess: true,
    data: {
      ...p.ru,
      specs: (doc.specs ?? []).map((row, idx) => ({ id: row.id, label: p.specs[idx].ru[0], value: p.specs[idx].ru[1] })),
    },
  })
  productIds[p.slug] = doc.id
}

// ---------- Namuna mashinalar (e'lon qilinmagan!) ----------
// Moslikni mutaxassis tekshirib, admin panelda "E'lon qilingan" belgisini yoqishi kerak.
const sampleCars = [
  { brand: 'Chevrolet', model: 'Nexia 3', engine: '1.5 L', kit: ['uztronic-obd', 'adax-r10-cng-reduktor', 'forsunka-rampasi-4'] },
  { brand: 'Chevrolet', model: 'Cobalt', engine: '1.5 L', kit: ['octron-pro-mp48-obd', 'adax-r10-cng-reduktor', 'forsunka-rampasi-4'] },
  { brand: 'Chevrolet', model: 'Damas', engine: '0.8 L', kit: ['uztronic', 'jy03-cng-reduktor'] },
]
for (const c of sampleCars) {
  const label = `${c.brand} ${c.model} ${c.engine}`
  if (await exists('cars', 'label', label)) continue
  await payload.create({
    collection: 'cars',
    overrideAccess: true,
    locale: 'uz',
    data: {
      brand: c.brand,
      model: c.model,
      engine: c.engine,
      gasType: ['cng'],
      kit: c.kit.map((s) => productIds[s]).filter(Boolean),
      published: false,
    },
  })
}

// ---------- Test seriya raqamlari: faqat SEED_TEST_SERIALS=1 bo'lsa (productionda yaratilmaydi) ----------
// Aks holda "ADAX-TEST-0001" kabi taxmin qilinadigan raqam haqiqiy serverda "asl mahsulot" deb ko'rinardi.
const tests = process.env.SEED_TEST_SERIALS !== '1' ? [] : [
  { serial: 'ADAX-TEST-0001', product: 'octron-pro-mp48-obd', status: 'active' as const },
  { serial: 'ADAX-TEST-0002', product: 'uztronic-obd', status: 'blocked' as const },
]
for (const s of tests) {
  if (await exists('serials', 'serial', s.serial)) continue
  await payload.create({
    collection: 'serials',
    overrideAccess: true,
    data: {
      serial: s.serial,
      product: productIds[s.product],
      productionDate: new Date().toISOString(),
      warrantyMonths: 12,
      status: s.status,
      note: 'Test yozuvi: saytni ishga tushirishdan oldin o\'chiring',
    },
  })
}

// ---------- Sozlamalar: hero rasm ----------
const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
if (!settings.heroImage) {
  const hero = mediaCache.get('photo_2026-12-07_07-30-21.jpg')
  if (hero) await payload.updateGlobal({ slug: 'site-settings', overrideAccess: true, data: { heroImage: hero } })
}

payload.logger.info('✅ Seed tugadi')
process.exit(0)
