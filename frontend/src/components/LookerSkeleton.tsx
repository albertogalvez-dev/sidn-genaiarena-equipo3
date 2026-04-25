/**
 * Skeleton visual que imita un informe de Looker Studio / Data Studio.
 *
 * Se usa como placeholder rico en EmbedCard cuando no hay URL configurada
 * (estado `reserved`). Mejor que un cuadro gris con texto, porque deja ver
 * como va a quedar la pagina cuando el embed real aterrice: un header con
 * titulo + filtros, una fila de KPIs (scorecards), un grafico principal y
 * dos charts secundarios.
 *
 * Todas las formas usan `--border` / `--muted` para que el skeleton siga el
 * modo claro/oscuro y la opacidad + `animate-pulse` le dan el shimmer clasico.
 *
 * Una pill arriba a la derecha deja claro que es vista previa, no dato real
 * (misma filosofia honesta que el resto del producto).
 */

export type LookerSkeletonProps = {
  /** Altura total en px (por defecto sigue la de EmbedCard). */
  height?: number
  /** Titulo del area, se usa solo en aria-label. */
  label?: string
}

const shimmer: React.CSSProperties = {
  background: 'color-mix(in srgb, var(--border) 80%, transparent)',
  borderRadius: 6,
}

export function LookerSkeleton({ height = 780, label = 'Informe' }: LookerSkeletonProps) {
  return (
    <div
      role="img"
      aria-label={`${label}: vista previa del informe (datos pendientes)`}
      style={{
        position: 'relative',
        height,
        padding: 24,
        background: 'color-mix(in srgb, var(--surface) 92%, var(--border))',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        overflow: 'hidden',
      }}
    >
      {/* Pill "Vista previa" arriba a la derecha */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 10px',
          borderRadius: 999,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--muted)',
          boxShadow: 'var(--shadow-xs)',
          zIndex: 2,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: 'var(--brand)',
            opacity: 0.65,
          }}
        />
        Vista previa
      </div>

      {/* Header: titulo + filtros */}
      <div
        className="animate-pulse"
        style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
      >
        <div style={{ ...shimmer, width: '40%', height: 20 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ ...shimmer, width: 90, height: 24, borderRadius: 999 }} />
          <div style={{ ...shimmer, width: 120, height: 24, borderRadius: 999 }} />
          <div style={{ ...shimmer, width: 70, height: 24, borderRadius: 999 }} />
        </div>
      </div>

      {/* Separador */}
      <div style={{ height: 1, background: 'var(--border)', opacity: 0.5 }} />

      {/* Fila de 4 scorecards (KPIs) */}
      <div
        className="animate-pulse"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
        }}
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            style={{
              padding: 14,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              minHeight: 92,
            }}
          >
            <div style={{ ...shimmer, width: '55%', height: 10 }} />
            <div style={{ ...shimmer, width: '35%', height: 22 }} />
            <div style={{ ...shimmer, width: '70%', height: 8 }} />
          </div>
        ))}
      </div>

      {/* Grafico principal (barras) */}
      <div
        className="animate-pulse"
        style={{
          flex: 1,
          padding: 16,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          minHeight: 180,
        }}
      >
        <div style={{ ...shimmer, width: '30%', height: 12 }} />
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 8,
            paddingBlock: 6,
          }}
        >
          {[0.55, 0.72, 0.48, 0.88, 0.61, 0.95, 0.7, 0.52, 0.83, 0.68, 0.91, 0.58].map(
            (h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * 100}%`,
                  ...shimmer,
                  borderRadius: '4px 4px 0 0',
                  opacity: 0.6 + (i % 3) * 0.12,
                }}
              />
            ),
          )}
        </div>
      </div>

      {/* Dos charts secundarios (pie + linea) */}
      <div
        className="animate-pulse"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
        }}
      >
        {/* Chart izquierdo: donut */}
        <div
          style={{
            padding: 16,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            minHeight: 140,
          }}
        >
          <div
            style={{
              width: 90,
              height: 90,
              borderRadius: 999,
              border: '14px solid color-mix(in srgb, var(--border) 80%, transparent)',
              borderTopColor: 'color-mix(in srgb, var(--brand) 40%, var(--border))',
              borderRightColor: 'color-mix(in srgb, var(--brand) 25%, var(--border))',
              flexShrink: 0,
            }}
          />
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {[0.9, 0.7, 0.55, 0.4].map((w, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    ...shimmer,
                    opacity: 0.8,
                  }}
                />
                <div style={{ ...shimmer, width: `${w * 100}%`, height: 8 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Chart derecho: linea temporal */}
        <div
          style={{
            padding: 16,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            minHeight: 140,
          }}
        >
          <div style={{ ...shimmer, width: '40%', height: 10 }} />
          <svg viewBox="0 0 200 70" preserveAspectRatio="none" style={{ width: '100%', flex: 1 }}>
            <path
              d="M 0 50 C 20 40, 40 55, 60 35 S 100 15, 120 28 S 160 45, 200 20"
              fill="none"
              stroke="color-mix(in srgb, var(--brand) 55%, var(--border))"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity={0.75}
            />
            <path
              d="M 0 55 C 20 52, 40 60, 60 50 S 100 40, 120 48 S 160 55, 200 45"
              fill="none"
              stroke="color-mix(in srgb, var(--muted) 60%, var(--border))"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="3 3"
              opacity={0.65}
            />
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ ...shimmer, width: 22, height: 6 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
