import { NextResponse, type NextRequest } from 'next/server'

/**
 * Stikerdagi QR qisqa havola: /q/KOD → /uz/tekshirish?s=KOD
 * (brauzer tili rus bo'lsa /ru/...).
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const s = decodeURIComponent(code).trim().toUpperCase().slice(0, 64)
  const locale = /^ru\b/i.test(req.headers.get('accept-language') ?? '') ? 'ru' : 'uz'
  const url = new URL(`/${locale}/tekshirish`, process.env.NEXT_PUBLIC_SERVER_URL || req.url)
  if (s) url.searchParams.set('s', s)
  return NextResponse.redirect(url, 307)
}
