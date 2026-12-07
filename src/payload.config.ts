import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { ru } from '@payloadcms/translations/languages/ru'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Products } from './collections/Products'
import { Cars } from './collections/Cars'
import { Serials } from './collections/Serials'
import { Leads } from './collections/Leads'
import { ServiceCenters } from './collections/ServiceCenters'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' — ADAX admin' },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  // Admin panel interfeysi tili (o'zbekcha tarjima Payload'da hali yo'q)
  i18n: {
    supportedLanguages: { ru, en },
    fallbackLanguage: 'ru',
  },
  // Sayt kontenti tillari
  localization: {
    locales: [
      { code: 'uz', label: "O'zbekcha" },
      { code: 'ru', label: 'Русский' },
    ],
    defaultLocale: 'uz',
    fallback: true,
  },
  collections: [Products, Categories, Cars, Serials, Leads, ServiceCenters, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [],
})
