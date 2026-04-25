/**
 * Tarjeta con medidor semicircular para el score de un area en el benchmark
 * competitivo. Estilo ejecutivo con paleta BBVA:
 *
 *  - Arco fino en dos capas: base neutra (track) + progreso con degradado
 *    en azules BBVA a lo largo del semicirculo completo
 *    (deep navy -> core blue -> aqua).
 *  - El arco coloreado se RECORTA con stroke-dasharray hasta el valor, asi
 *    el color que termina pintando coincide con la posicion del valor y no
 *    es un degradado falso.
 *  - Punto en la punta del progreso (sustituye a la aguja, look mas limpio).
 *  - Numero grande dominante + escala (min / mid / max) como referencia.
 *  - Si `value` es undefined, la barra no se pinta y el numero muestra "--"
 *    con copy "Pendiente de datos" (estado honesto, no se inventa valor).
 */

export type TachometerCardProps = {
  /** Titulo visible (p.ej. "Web & SEO"). */
  title: string
  /** Valor actual. Si es undefined, tarjeta entra en estado "Pendiente". */
  value?: number
  /** Extremo inferior de la escala. */
  min?: number
  /** Extremo superior de la escala. */
  max?: number
  /** Texto pequeno opcional debajo del numero (override del default). */
  subtitle?: string
  /** Etiqueta accesible. */
  ariaLabel?: string
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Convierte un valor 0..1 a punto sobre un semicirculo de radio r centrado en (cx, cy). */
function polar(normalized: number, cx: number, cy: number, r: number) {
  const angle = Math.PI * (1 - clamp(normalized, 0, 1))
  return { x: cx + Math.cos(angle) * r, y: cy - Math.sin(angle) * r }
}

/** Formateo numerico siempre con coma decimal y 2 decimales. */
function fmt(n: number) {
  return n.toFixed(2).replace('.', ',')
}

export function TachometerCard({
  title,
  value,
  min = 0,
  max = 10,
  subtitle,
  ariaLabel,
}: TachometerCardProps) {
  const hasValue = typeof value === 'number' && Number.isFinite(value)
  const normalized = hasValue ? (clamp(value as number, min, max) - min) / (max - min) : 0

  // Geometria SVG
  const cx = 110
  const cy = 108
  const r = 82

  // Path completo: arco semicircular
  const start = polar(0, cx, cy, r)
  const end = polar(1, cx, cy, r)
  const trackPath = `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`

  // Punta del progreso
  const tip = polar(normalized, cx, cy, r)

  // Tick marks: min / mid / max (lineas cortas apuntando hacia fuera)
  const ticks = [0, 0.5, 1].map((t) => {
    const inner = polar(t, cx, cy, r - 10)
    const outer = polar(t, cx, cy, r + 2)
    const label = polar(t, cx, cy, r + 16)
    return { t, inner, outer, label }
  })

  // Perimetro del arco completo (semicirculo)
  const perimeter = Math.PI * r

  const displayValue = hasValue ? fmt(value as number) : '--'
  const defaultSubtitle = hasValue ? `Escala ${min} – ${max}` : 'Pendiente de datos'

  // Paleta BBVA: azul profundo -> azul core -> aqua. El arco deja como
  // "menos encendido" los valores bajos y llega al aqua corporativo en la
  // cima del score, asi se lee como progreso hacia la marca.
  const COLOR_LOW = '#072146' // BBVA deep navy
  const COLOR_MID = '#1464A5' // BBVA core blue
  const COLOR_HIGH = '#2DCCCD' // BBVA aqua

  // Color del marcador (punto) en la punta: toma el color correspondiente
  // a la posicion actual del valor.
  const tipColor = normalized < 0.34 ? COLOR_LOW : normalized < 0.67 ? COLOR_MID : COLOR_HIGH

  // Slug seguro para ids de SVG (evita espacios/acentos en el title)
  const gradId = `tach-grad-${title.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`

  return (
    <section
      aria-label={ariaLabel ?? title}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px 20px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        boxShadow: 'var(--shadow-xs)',
        minHeight: '100%',
      }}
    >
      {/* arco + numero */}
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
        <svg
          viewBox="0 0 220 140"
          style={{ width: '100%', maxWidth: 280, height: 'auto', display: 'block' }}
          role="img"
          aria-label={
            hasValue
              ? `${title}: ${displayValue} sobre ${max}`
              : `${title}: pendiente de datos`
          }
        >
          <defs>
            {/* Degradado a lo largo del arco, en X (rojo izq -> verde der) */}
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={COLOR_LOW} />
              <stop offset="50%" stopColor={COLOR_MID} />
              <stop offset="100%" stopColor={COLOR_HIGH} />
            </linearGradient>
          </defs>

          {/* Track base */}
          <path
            d={trackPath}
            fill="none"
            stroke="color-mix(in srgb, var(--border) 85%, transparent)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Progreso: el arco completo esta pintado con el degradado, pero lo
              recortamos via stroke-dasharray para mostrar solo hasta el valor.
              Asi el color en la punta coincide con la posicion real del score. */}
          {hasValue ? (
            <>
              <path
                d={trackPath}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${perimeter * normalized} ${perimeter}`}
              />
              {/* Punto en la punta del progreso */}
              <circle
                cx={tip.x}
                cy={tip.y}
                r={5.5}
                fill="var(--surface)"
                stroke={tipColor}
                strokeWidth="2.5"
              />
            </>
          ) : null}

          {/* Ticks */}
          {ticks.map(({ t, inner, outer, label }) => (
            <g key={t}>
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="color-mix(in srgb, var(--muted) 50%, transparent)"
                strokeWidth="1.2"
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  fill: 'var(--muted)',
                  letterSpacing: '0.03em',
                }}
              >
                {t === 0 ? min : t === 1 ? max : (min + max) / 2}
              </text>
            </g>
          ))}

          {/* Numero grande centrado */}
          <text
            x={cx}
            y={cy - 12}
            textAnchor="middle"
            style={{
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              fill: 'var(--text)',
            }}
          >
            {displayValue}
          </text>
        </svg>
      </div>

      {/* footer */}
      <div
        style={{
          textAlign: 'center',
          fontSize: '0.72rem',
          color: 'var(--muted)',
          letterSpacing: '0.02em',
        }}
      >
        {subtitle ?? defaultSubtitle}
      </div>
    </section>
  )
}
