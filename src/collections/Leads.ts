import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { isAdmin } from '../access'
import { regionName } from '../lib/regions'
import { escapeHtml, sendTelegram } from '../lib/telegram'

export const LEAD_TYPES = [
  { label: "O'rnatishga yozilish", value: 'install', emoji: '🚗' },
  { label: 'Diler / hamkorlik arizasi', value: 'dealer', emoji: '🤝' },
  { label: "Narxni so'rash", value: 'price', emoji: '💰' },
  { label: 'Umumiy savol', value: 'contact', emoji: '✉️' },
] as const

const notifyTelegram: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc

  const type = LEAD_TYPES.find((t) => t.value === doc.type)
  let productTitle = ''
  if (doc.product) {
    try {
      const id = typeof doc.product === 'object' ? doc.product.id : doc.product
      const p = await req.payload.findByID({ collection: 'products', id, depth: 0, locale: 'uz', req })
      productTitle = p?.title ?? ''
    } catch {
      /* mahsulot o'chirilgan bo'lishi mumkin */
    }
  }

  const lines = [
    `${type?.emoji ?? '📩'} <b>${escapeHtml(type?.label ?? 'Yangi ariza')}</b>`,
    '',
    `👤 ${escapeHtml(doc.name ?? '')}`,
    `📞 ${escapeHtml(doc.phone ?? '')}`,
    doc.region ? `📍 ${escapeHtml(regionName(doc.region, 'uz'))}` : '',
    doc.company ? `🏢 ${escapeHtml(doc.company)}` : '',
    doc.car ? `🚘 ${escapeHtml(doc.car)}` : '',
    productTitle ? `📦 ${escapeHtml(productTitle)}` : '',
    doc.message ? `\n💬 ${escapeHtml(doc.message)}` : '',
    '',
    `🌐 ${doc.locale === 'ru' ? 'RU' : 'UZ'} · #${doc.id}`,
  ].filter((l) => l !== '')

  const sent = await sendTelegram(lines.join('\n'))
  if (sent) {
    // Yuborilganini belgilab qo'yamiz (hookni qayta chaqirmaslik uchun context bilan)
    await req.payload.update({
      collection: 'leads',
      id: doc.id,
      data: { telegramSent: true },
      req,
      context: { skipTelegram: true },
    })
  }
  return doc
}

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Ariza', plural: 'Arizalar' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['type', 'name', 'phone', 'region', 'status', 'createdAt'],
    group: 'Arizalar',
    description: "Saytdagi formalardan kelgan arizalar. Har bir yangi ariza Telegram guruhga ham yuboriladi.",
  },
  defaultSort: '-createdAt',
  // Faqat server (sayt formasi overrideAccess bilan) va admin yaratadi
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: {
    afterChange: [
      (args) => (args.context?.skipTelegram ? args.doc : notifyTelegram(args)),
    ],
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      label: 'Ariza turi',
      required: true,
      options: LEAD_TYPES.map(({ label, value }) => ({ label, value })),
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Ism', required: true, maxLength: 120 },
        { name: 'phone', type: 'text', label: 'Telefon', required: true, maxLength: 40 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'region', type: 'text', label: 'Viloyat' },
        { name: 'company', type: 'text', label: 'Kompaniya / servis nomi', maxLength: 200 },
      ],
    },
    { name: 'car', type: 'text', label: 'Mashina', maxLength: 200 },
    { name: 'product', type: 'relationship', relationTo: 'products', label: 'Mahsulot' },
    { name: 'message', type: 'textarea', label: 'Xabar', maxLength: 2000 },
    {
      name: 'status',
      type: 'select',
      label: 'Holati',
      defaultValue: 'new',
      options: [
        { label: '🆕 Yangi', value: 'new' },
        { label: '⏳ Ishlanmoqda', value: 'in_progress' },
        { label: '✅ Bajarildi', value: 'done' },
        { label: '❌ Bekor qilindi', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'telegramSent',
      type: 'checkbox',
      label: 'Telegramga yuborildi',
      defaultValue: false,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'locale',
      type: 'text',
      label: 'Sayt tili',
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'adminNote', type: 'textarea', label: 'Admin izohi' },
  ],
}
