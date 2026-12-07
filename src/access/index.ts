import type { Access } from 'payload'

/** Faqat tizimga kirgan admin */
export const isAdmin: Access = ({ req }) => Boolean(req.user)

/** Hamma o'qiy oladi */
export const anyone: Access = () => true

/** Admin hammasini ko'radi, mehmon faqat e'lon qilinganlarini */
export const publishedOrAdmin: Access = ({ req }) => {
  if (req.user) return true
  return { published: { equals: true } }
}
