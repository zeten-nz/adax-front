import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'

/**
 * Asl mahsulotni tekshirish bazasi. Ommaga ochiq emas:
 * sayt faqat server tomonida seriya raqamini qidiradi va cheklangan javob qaytaradi.
 */
export const Serials: CollectionConfig = {
  slug: 'serials',
  labels: { singular: 'Seriya raqami', plural: 'Seriya raqamlari' },
  admin: {
    useAsTitle: 'serial',
    defaultColumns: ['serial', 'product', 'productionDate', 'status', 'checks'],
    group: 'Kafolat',
    description:
      "Har bir sotilgan mahsulotning seriya raqami. QR kod: https://adax.uz/q/SERIYA (yoki /uz/tekshirish?s=SERIYA). " +
      "Ko'p kodni birdaniga yuklash: npm run import:serials (README). " +
      "Muhim: raqamlar ketma-ket bo'lmasin (masalan ADAX-7KQ2-91XM), aks holda qalbakichi haqiqiy raqamni taxmin qilishi mumkin. " +
      "\"Tekshirishlar soni\" faqat ma'lumot uchun: uni har kim oshira oladi.",
  },
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.serial) data.serial = String(data.serial).trim().toUpperCase()
        return data
      },
    ],
  },
  fields: [
    { name: 'serial', type: 'text', label: 'Seriya raqami', required: true, unique: true, index: true },
    { name: 'product', type: 'relationship', relationTo: 'products', label: 'Mahsulot', required: true },
    {
      type: 'row',
      fields: [
        { name: 'productionDate', type: 'date', label: 'Ishlab chiqarilgan sana', admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'warrantyMonths', type: 'number', label: 'Kafolat (oy)', defaultValue: 12, min: 0 },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'Holati',
      defaultValue: 'active',
      required: true,
      options: [
        { label: 'Faol (asl mahsulot)', value: 'active' },
        { label: "Bloklangan (o'g'irlangan / qalbaki)", value: 'blocked' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'checks',
      type: 'number',
      label: 'Necha marta tekshirilgan',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'note', type: 'textarea', label: 'Ichki izoh (mijozga ko\'rinmaydi)' },
  ],
}
