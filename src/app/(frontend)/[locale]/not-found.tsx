import Link from 'next/link'

// Til aniqlanmagan holat uchun ikki tilda
export default function NotFound() {
  return (
    <section className="section">
      <div className="container notfound">
        <span className="notfound__code">404</span>
        <h1>Sahifa topilmadi · Страница не найдена</h1>
        <Link href="/uz" className="btn btn--primary">
          Bosh sahifaga · На главную
        </Link>
      </div>
    </section>
  )
}
