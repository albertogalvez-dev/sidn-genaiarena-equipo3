'use client'

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen grid place-items-center p-6" style={{ background: 'var(--bg)' }}>
      <div
        className="w-full max-w-sm rounded-2xl p-8 flex flex-col items-center gap-5 text-center"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <span className="text-4xl">⚠️</span>
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-bold m-0" style={{ color: 'var(--text)' }}>
            Algo salió mal
          </h2>
          <p className="text-sm m-0" style={{ color: 'var(--muted)' }}>
            El dashboard no pudo cargar correctamente. Puedes intentarlo de nuevo.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-xl px-5 py-2.5 text-white font-bold text-sm border-0 cursor-pointer"
          style={{ background: 'linear-gradient(120deg, var(--brand), var(--brand-2))' }}
        >
          Reintentar
        </button>
      </div>
    </div>
  )
}
