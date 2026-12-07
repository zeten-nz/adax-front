import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Fayl', plural: 'Rasmlar va fayllar' },
  admin: { group: 'Kontent' },
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Tavsif (alt)',
      localized: true,
      required: true,
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [
      { name: 'thumb', width: 480, height: 480, fit: 'inside' },
      { name: 'large', width: 1400, height: 1400, fit: 'inside' },
    ],
  },
}
