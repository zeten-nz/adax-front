import { notFound } from 'next/navigation'

// Mavjud bo'lmagan har qanday manzil: o'z dizaynimizdagi 404 sahifa (header/footer bilan)
export default function CatchAll() {
  notFound()
}
