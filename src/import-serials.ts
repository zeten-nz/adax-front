/**
 * Seriya raqamlarini fayldan bazaga yuklash.
 *
 *   SERIALS_FILE=/yo'l/kodlar.csv PRODUCT_SLUG=adax-r10-cng-reduktor npm run import:serials
 *
 * Fayl: .csv yoki .txt, har qatorda bitta kod (birinchi ustun olinadi, sarlavha qatori o'tkazib yuboriladi).
 * Excel faylni avval "CSV" qilib saqlang. Bazada bor kodlar qayta qo'shilmaydi, shuning uchun
 * skriptni bir necha marta ishga tushirish xavfsiz.
 *
 * Muhim: kodlar fayli maxfiy. Uni git repozitoriyaga qo'shmang (repo ochiq).
 */
import config from '@payload-config'
import fs from 'fs'
import { getPayload } from 'payload'

const file = process.env.SERIALS_FILE
const slug = process.env.PRODUCT_SLUG || 'adax-r10-cng-reduktor'
const months = Number(process.env.WARRANTY_MONTHS || 12)
if (!file || !fs.existsSync(file)) {
  console.error('SERIALS_FILE topilmadi:', file)
  process.exit(1)
}

const payload = await getPayload({ config })

const product = (
  await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })
).docs[0]
if (!product) {
  console.error('Mahsulot topilmadi:', slug)
  process.exit(1)
}

// Kod formati: kamida 8 belgi, harf VA raqam aralash (sarlavha qatori "CODE"/"SERIAL" kabi so'zlar o'tmaydi)
const VALID = /^(?=.*\d)(?=.*[A-Z])[A-Z0-9-]{8,64}$/
const rows = fs
  .readFileSync(file, 'utf8')
  .split(/\r?\n/)
  .map((l) => l.split(/[,;\t]/)[0].replace(/"/g, '').trim().toUpperCase())
  .filter(Boolean)
const bad = rows.filter((c) => !VALID.test(c))
if (bad.length > 1 || (bad.length === 1 && rows[0] !== bad[0])) {
  // Bitta sarlavha qatoridan boshqa noto'g'ri qator bo'lsa, hech narsa yuklamaymiz
  console.error(`Noto'g'ri qatorlar (${bad.length}):`, bad.slice(0, 10))
  process.exit(1)
}
const codes = [...new Set(rows.filter((c) => VALID.test(c)))]

// Bazadagi mavjud kodlar
const existing = new Set<string>()
for (let page = 1; ; page++) {
  const res = await payload.find({
    collection: 'serials',
    limit: 1000,
    page,
    depth: 0,
    overrideAccess: true,
    select: { serial: true },
  })
  res.docs.forEach((d) => existing.add(d.serial))
  if (!res.hasNextPage) break
}

const todo = codes.filter((c) => !existing.has(c))
console.log(`Fayldagi kodlar: ${codes.length}, bazada bor: ${codes.length - todo.length}, qo'shiladi: ${todo.length}`)

let done = 0
for (const serial of todo) {
  await payload.create({
    collection: 'serials',
    overrideAccess: true,
    data: { serial, product: product.id, warrantyMonths: months, status: 'active' },
  })
  if (++done % 500 === 0) console.log(`  ${done}/${todo.length}`)
}
console.log(`Tayyor: ${done} ta kod qo'shildi (${product.slug}).`)
process.exit(0)
