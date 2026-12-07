import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdmin } from '../access'
import { REGIONS } from '../lib/regions'

export const ServiceCenters: CollectionConfig = {
  slug: 'service-centers',
  labels: { singular: 'Servis markazi', plural: "O'rnatish joylari" },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'region', 'city', 'phone', 'published'],
    group: 'Servis',
    description: "ADAX uskunalarini o'rnatadigan markazlar (masalan, STAG tarmog'i)",
  },
  defaultSort: 'region',
  access: { read: publishedOrAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'name', type: 'text', label: 'Nomi', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'region',
          type: 'select',
          label: 'Viloyat',
          required: true,
          options: REGIONS.map((r) => ({ label: r.uz, value: r.value })),
        },
        { name: 'city', type: 'text', label: 'Shahar / tuman' },
      ],
    },
    { name: 'address', type: 'text', label: 'Manzil', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', label: 'Telefon' },
        { name: 'hours', type: 'text', label: 'Ish vaqti', localized: true },
      ],
    },
    { name: 'mapUrl', type: 'text', label: 'Xarita havolasi (Google / Yandex)' },
    {
      name: 'published',
      type: 'checkbox',
      label: "E'lon qilingan",
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}
