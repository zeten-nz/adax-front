import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin', plural: 'Adminlar' },
  admin: { useAsTitle: 'email', group: 'Tizim' },
  auth: true,
  fields: [{ name: 'name', type: 'text', label: 'Ism' }],
}
