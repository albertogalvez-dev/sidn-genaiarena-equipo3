/**
 * Ranking competitivo compacto de 4 marcas (cliente + 3 competidores) para
 * una misma area. Mismo look ejecutivo que TachometerCard.
 *
 *  - Lista ordenada de mayor a menor score.
 *  - Barra horizontal proporcional al score (escala 0-max).
 *  - La marca del cliente (self) se destaca: borde izquierdo de marca,
 *    fondo sutil, texto mas denso.
 *  - Si algun competidor no tiene score, aparece como "Pendiente" y su
 *    barra se dibuja como un track neutro (no inventamos valor).
 *  - Si no hay ningun score disponible, la card cae a un estado honesto
 *    "Pendiente de datos de ranking".
 */

export type RankingEntry = {
  /** Nombre visible de la marca (p.ej. "BBVA", "Santander"). */
  name: string
  /** Score 0..max. undefined => fila "Pendiente". */
  value?: number
  /** Si es la marca del cliente (se destaca). */
  self?: boolean
}

export type CompetitorRankingCardProps = {
  /** Titulo visible de la tarjeta. */
  title: string
  /** Lista de marcas a rankear (cliente + competidores). */
  entries: RankingEntry[]
  /** Tope de la escala (default 10). */
  max?: number
  /** Subtitulo opcional al pie. */
  subtitle?: string
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

const fmt = (n: number) => n.toFixed(2).replace('.', ',')

export function CompetitorRankingCard({
  title,
  entries,
  max = 10,
  subtitle,
}: CompetitorRankingCardProps) {
  // Orden: primero los que tienen valor (desc), luego los pendientes al final.
  const ordered = [...entries].sort((a, b) => {
    const av = typeof a.value === 'number' ? a.value : -Infinity
    const bv = typeof b.value === 'number' ? b.value : -Infinity
    return bv - av
  })

  const withValue = ordered.filter((e) => typeof e.value === 'number')
  const hasAnyValue = withValue.length > 0

  // Posicion del cliente dentro del ranking (solo si tiene valor y hay al menos
  // un valor con el que compararse).
  const selfEntry = ordered.find((e) => e.self)
  const selfHasValue = typeof selfEntry?.value === 'number'
  const selfPosition = selfHasValue
    ? ordered.filter((e) => typeof e.value === 'number').findIndex((e) => e.self) + 1
    : null
  const totalRanked = withValue.length

  return (
    <section
      aria-label={title}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px 20px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        boxShadow: 'var(--shadow-xs)',
        minHeight: '100%',
      }}
    >
      {/* Header: titulo + veredicto */}
      <header style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h3
          style={{
            margin: 0,
            fontSize: '0.95rem',
            fontWeight: 700,
            color: 'var(--text)',
            lineHeight: 1.3,
          }}
        >
          {title}
        </h3>
        {selfPosition !== null ? (
          <p
            style={{
              margin: 0,
              fontSize: '0.78rem',
              color: 'var(--muted)',
              lineHeight: 1.4,
            }}
          >
            Posición{' '}
            <strong style={{ color: 'var(--text)', fontWeight: 700 }}>
              {selfPosition}º de {totalRanked}
            </strong>
          </p>
        ) : (
          <p
            style={{
              margin: 0,
              fontSize: '0.78rem',
              color: 'var(--muted)',
              lineHeight: 1.4,
            }}
          >
            Pendiente de datos de ranking
          </p>
        )}
      </header>

      {/* Filas */}
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {ordered.map((entry, idx) => {
          const hasValue = typeof entry.value === 'number'
          const pct = hasValue ? (clamp(entry.value as number, 0, max) / max) * 100 : 0
          const rankLabel = hasValue ? `${idx + 1}` : '–'

          return (
            <li
              key={entry.name}
              style={{
                display: 'grid',
                gridTemplateColumns: '14px 1fr auto',
                alignItems: 'center',
                gap: 10,
                padding: '6px 10px 6px 8px',
                borderRadius: 'var(--radius-sm)',
                background: entry.self
                  ? 'color-mix(in srgb, var(--brand) 7%, transparent)'
                  : 'transparent',
                borderLeft: entry.self
                  ? '3px solid var(--brand)'
                  : '3px solid transparent',
              }}
            >
              {/* Posicion */}
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: entry.self ? 'var(--brand)' : 'var(--muted)',
                  textAlign: 'center',
                  letterSpacing: '0.02em',
                }}
              >
                {rankLabel}
              </span>

              {/* Nombre + barra */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: entry.self ? 700 : 500,
                    color: 'var(--text)',
                  }}
                >
                  {entry.name}
                  {entry.self ? (
                    <span
                      style={{
                        marginLeft: 8,
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: 'var(--brand)',
                      }}
                    >
                      Tú
                    </span>
                  ) : null}
                </span>
                <div
                  style={{
                    position: 'relative',
                    height: 6,
                    borderRadius: 999,
                    background: 'color-mix(in srgb, var(--border) 70%, transparent)',
                    overflow: 'hidden',
                  }}
                >
                  {hasValue ? (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: `${pct}%`,
                        borderRadius: 999,
                        background: entry.self
                          ? 'var(--brand)'
                          : 'color-mix(in srgb, var(--muted) 55%, var(--text))',
                      }}
                    />
                  ) : null}
                </div>
              </div>

              {/* Valor */}
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: entry.self ? 800 : 600,
                  color: hasValue ? 'var(--text)' : 'var(--muted)',
                  fontVariantNumeric: 'tabular-nums',
                  minWidth: 40,
                  textAlign: 'right',
                }}
              >
                {hasValue ? fmt(entry.value as number) : 'Pendiente'}
              </span>
            </li>
          )
        })}
      </ul>

      {/* Footer */}
      {subtitle || hasAnyValue ? (
        <div
          style={{
            marginTop: 'auto',
            fontSize: '0.7rem',
            color: 'var(--muted)',
            letterSpacing: '0.02em',
          }}
        >
          {subtitle ?? `Escala 0 – ${max}`}
        </div>
      ) : null}
    </section>
  )
}
