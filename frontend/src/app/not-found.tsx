import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="text-center flex flex-col items-center gap-6">
        <p
          className="text-8xl font-black"
          style={{
            background: 'linear-gradient(120deg, var(--brand), var(--brand-2))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          404
        </p>
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-bold m-0" style={{ color: 'var(--text)' }}>
            Página no encontrada
          </h1>
          <p className="text-sm m-0" style={{ color: 'var(--muted)' }}>
            La página que buscas no existe o ha sido movida.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl px-6 py-3 text-white font-bold text-sm no-underline"
          style={{ background: 'linear-gradient(120deg, var(--brand), var(--brand-2))' }}
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
