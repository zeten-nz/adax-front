import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdmin } from '../access'
import { slugField } from '../lib/slug'
import type { FieldAccess } from 'payload'

// Narx yashirilgan bo'lsa, u ommaviy API orqali ham ko'rinmasin
const priceVisible: FieldAccess = ({ req, doc }) => Boolean(req.user) || Boolean(doc?.showPrice)

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Mahsulot', plural: 'Mahsulotlar' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'showPrice', 'price', 'published'],
    group: 'Katalog',
  },
  defaultSort: 'order',
  access: { read: publishedOrAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Asosiy',
          fields: [
            { name: 'title', type: 'text', label: 'Nomi', localized: true, required: true },
            { name: 'sku', type: 'text', label: 'Artikul / model kodi' },
            {
              name: 'category',
              type: 'relationship',
              relationTo: 'categories',
              label: 'Kategoriya',
              required: true,
            },
            {
              name: 'gasType',
              type: 'select',
              label: 'Gaz turi',
              hasMany: true,
              options: [
                { label: 'Metan (CNG)', value: 'cng' },
                { label: 'Propan (LPG)', value: 'lpg' },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Qisqa tavsif (kartochkada)',
              localized: true,
            },
            { name: 'description', type: 'textarea', label: "To'liq tavsif", localized: true },
          ],
        },
        {
          label: 'Rasmlar va fayllar',
          fields: [
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: 'Rasmlar (birinchisi asosiy)',
            },
            {
              name: 'documents',
              type: 'array',
              label: 'Hujjatlar (PDF: qo\'llanma, sertifikat)',
              fields: [
                { name: 'title', type: 'text', label: 'Nomi', localized: true, required: true },
                { name: 'file', type: 'upload', relationTo: 'media', required: true },
              ],
            },
          ],
        },
        {
          label: 'Xususiyatlar',
          fields: [
            {
              name: 'specs',
              type: 'array',
              label: 'Texnik xususiyatlar',
              labels: { singular: 'Xususiyat', plural: 'Xususiyatlar' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', label: 'Nomi', localized: true, required: true },
                    { name: 'value', type: 'text', label: 'Qiymati', localized: true, required: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    // --- Narx: admin hal qiladi ---
    {
      name: 'showPrice',
      type: 'checkbox',
      label: "Narxni saytda ko'rsatish",
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: "O'chiq bo'lsa yoki narx kiritilmagan bo'lsa, \"Narxni so'rash\" tugmasi chiqadi",
      },
    },
    {
      name: 'price',
      type: 'number',
      label: "Narx (so'm)",
      min: 0,
      access: { read: priceVisible },
      admin: {
        position: 'sidebar',
        condition: (data) => Boolean(data?.showPrice),
      },
    },
    {
      name: 'oldPrice',
      type: 'number',
      label: "Eski narx (chegirma uchun, ixtiyoriy)",
      min: 0,
      access: { read: priceVisible },
      admin: {
        position: 'sidebar',
        condition: (data) => Boolean(data?.showPrice),
      },
    },
    {
      name: 'inStock',
      type: 'checkbox',
      label: 'Omborda bor',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Bosh sahifada ko\'rsatish',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'published',
      type: 'checkbox',
      label: "E'lon qilingan",
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Tartib raqami',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    slugField('title'),
  ],
}
