export default function DashboardLoading() {
  return (
    <div
      className="flex items-center gap-3"
      style={{ padding: '12px 0', color: 'var(--muted)', fontSize: '0.85rem' }}
    >
      <div
        className="w-4 h-4 rounded-full border-2 animate-spin"
        style={{ borderColor: 'var(--border)', borderTopColor: 'var(--brand)' }}
      />
      <span>Cargando…</span>
    </div>
  )
}
