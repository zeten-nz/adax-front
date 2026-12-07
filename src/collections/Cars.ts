import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdmin } from '../access'

/**
 * "Mashina bo'yicha tanlash" uchun: har bir yozuv = marka + model + dvigatel
 * va unga mos ADAX komplekti (mahsulotlar ro'yxati).
 */
export const Cars: CollectionConfig = {
  slug: 'cars',
  labels: { singular: 'Mashina', plural: 'Mashinalar (moslik)' },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['brand', 'model', 'engine', 'published'],
    group: 'Katalog',
    description: "Mijoz saytda marka → model → dvigatelni tanlaganda shu yerda bog'langan komplekt chiqadi",
  },
  defaultSort: 'brand',
  access: { read: publishedOrAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: {
    beforeChange: [
      ({ data }) => {
        data.label = [data.brand, data.model, data.engine].filter(Boolean).join(' ')
        return data
      },
    ],
  },
  fields: [
    { name: 'label', type: 'text', admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        { name: 'brand', type: 'text', label: 'Marka', required: true, admin: { placeholder: 'Chevrolet' } },
        { name: 'model', type: 'text', label: 'Model', required: true, admin: { placeholder: 'Nexia 3' } },
        { name: 'engine', type: 'text', label: 'Dvigatel', admin: { placeholder: '1.5 L, 4 silindr' } },
      ],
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
      name: 'kit',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'Mos ADAX komplekti (mahsulotlar)',
      required: true,
    },
    { name: 'note', type: 'textarea', label: 'Izoh (mijozga ko\'rinadi)', localized: true },
    {
      name: 'published',
      type: 'checkbox',
      label: "E'lon qilingan",
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}
