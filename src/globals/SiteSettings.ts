import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Sayt sozlamalari',
  admin: { group: 'Tizim' },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Kontaktlar',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text', label: 'Asosiy telefon', admin: { placeholder: '+998 90 000-00-00' } },
                { name: 'phone2', type: 'text', label: "Qo'shimcha telefon" },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email', label: 'Email' },
                { name: 'telegram', type: 'text', label: 'Telegram (havola)', admin: { placeholder: 'https://t.me/adax_uz' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'instagram', type: 'text', label: 'Instagram (havola)' },
                { name: 'youtube', type: 'text', label: 'YouTube (havola)' },
              ],
            },
            { name: 'address', type: 'text', label: 'Manzil', localized: true },
            { name: 'workHours', type: 'text', label: 'Ish vaqti', localized: true },
            { name: 'mapUrl', type: 'text', label: 'Ofis xaritada (havola)' },
          ],
        },
        {
          label: 'Bosh sahifa',
          fields: [
            { name: 'heroTitle', type: 'text', label: 'Hero sarlavha', localized: true },
            { name: 'heroSubtitle', type: 'textarea', label: 'Hero matn', localized: true },
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Hero rasm' },
            {
              name: 'stats',
              type: 'array',
              label: "Raqamlar (bo'sh bo'lsa blok ko'rinmaydi)",
              maxRows: 4,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', label: 'Raqam', required: true, admin: { placeholder: '12' } },
                    { name: 'label', type: 'text', label: 'Izoh', localized: true, required: true, admin: { placeholder: 'oy kafolat' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Biz haqimizda',
          fields: [
            { name: 'aboutText', type: 'textarea', label: 'Kompaniya haqida matn', localized: true },
            { name: 'productionText', type: 'textarea', label: 'Ishlab chiqarish haqida matn', localized: true },
            {
              name: 'productionImages',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: 'Ishlab chiqarish rasmlari (sex, sifat nazorati)',
            },
            {
              name: 'certificates',
              type: 'array',
              label: 'Sertifikatlar',
              fields: [
                { name: 'title', type: 'text', label: 'Nomi', localized: true, required: true },
                { name: 'file', type: 'upload', relationTo: 'media', label: 'Rasm yoki PDF' },
              ],
            },
          ],
        },
        {
          label: 'Kalkulyator',
          description: "Tejash kalkulyatoridagi boshlang'ich narxlar (so'm)",
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'petrolPrice', type: 'number', label: 'Benzin, 1 litr', defaultValue: 10000 },
                { name: 'methanePrice', type: 'number', label: 'Metan, 1 m³', defaultValue: 4500 },
                { name: 'propanePrice', type: 'number', label: 'Propan, 1 litr', defaultValue: 5000 },
              ],
            },
          ],
        },
      ],
    },
  ],
}
