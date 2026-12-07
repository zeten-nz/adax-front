import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '../access'
import { slugField } from '../lib/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategoriya', plural: 'Kategoriyalar' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'order'], group: 'Katalog' },
  defaultSort: 'order',
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', label: 'Nomi', localized: true, required: true },
    { name: 'description', type: 'textarea', label: 'Qisqa tavsif', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Rasm' },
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
