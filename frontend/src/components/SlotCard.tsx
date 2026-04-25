export type SlotCardProps = {
  /** Titulo del bloque. */
  title: string
  /** Tipo de contenido que ira en el slot (chart, tabla, texto...). */
  kind: string
  /** Estado actual. */
  status?: 'reserved' | 'pending' | 'disabled'
  /** Responsable del slot. */
  owner?: string
  /** Nota secundaria (metodologia, fuente, etc). */
  note?: string
  /** Altura visual. */
  height?: number
}

const statusLabel: Record<NonNullable<SlotCardProps['status']>, { text: string; color: string }> = {
  reserved: { text: 'Slot reservado', color: 'var(--brand)' },
  pending: { text: 'Pendiente de definicion', color: 'var(--warn)' },
  disabled: { text: 'Deshabilitado', color: 'var(--muted)' },
}

/**
 * Variante textual de EmbedCard para bloques que todavia no tienen cuadro
 * externo pero que deben quedar listos en la UI.
 */
export function SlotCard({
  title,
  kind,
  status = 'reserved',
  owner,
  note,
  height = 180,
}: SlotCardProps) {
  const label = statusLabel[status]

  return (
    <article
      className="embed-card"
      data-slot-status={status}
      style={{ minHeight: height }}
    >
      <header className="embed-card__header">
        <h3>{title}</h3>
        <p>{kind}</p>
      </header>

      <div
        className="embed-card__placeholder"
        style={{
          height,
          display: 'grid',
          gap: '6px',
          alignContent: 'center',
          justifyItems: 'center',
        }}
      >
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            color: label.color,
            border: `1px solid ${label.color}`,
            borderRadius: '999px',
            padding: '2px 10px',
          }}
        >
          {label.text}
        </span>
        {owner ? (
          <small style={{ color: 'var(--muted)' }}>Responsable: {owner}</small>
        ) : null}
        {note ? <small style={{ color: 'var(--muted)' }}>{note}</small> : null}
      </div>
    </article>
  )
}
