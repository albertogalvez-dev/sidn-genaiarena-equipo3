import Link from 'next/link'
import { ArrowRight, CircleDashed, CircleDot, FileText, Lightbulb, BellRing } from 'lucide-react'
import type { HistoryWeek } from '../lib/history'

/**
 * Semanas con informe mockup disponible. El resto de filas siguen mostrando
 * "Ver informe" pero el botón no navega a ninguna parte, a la espera del
 * archivado real por parte del backend.
 */
const AVAILABLE_WEEKS = new Set(['2026-04-20', '2026-04-13'])

export type HistoryTableProps = {
  /** Filas ya generadas (mezcla de semana actual + archivadas). */
  weeks: HistoryWeek[]
}

/**
 * Tabla de Historial.
 *
 * Columnas: Semana | Estado | Insights | Alertas | Acciones.
 *
 * Todas las filas muestran el botón "Ver informe". Solo las semanas listadas
 * en AVAILABLE_WEEKS llevan a la ruta /dashboard/informe/<id>; el resto son
 * botones inertes hasta que el backend archive los informes.
 */
export function HistoryTable({ weeks }: HistoryTableProps) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xs)',
        overflow: 'hidden',
      }}
    >
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'separate',
            borderSpacing: 0,
            fontSize: '0.88rem',
          }}
        >
          <thead>
            <tr>
              <Th>Semana</Th>
              <Th>Estado</Th>
              <Th align="right">Insights</Th>
              <Th align="right">Alertas</Th>
              <Th align="right">Acciones</Th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, idx) => {
              const isCurrent = week.status === 'current'
              return (
                <tr
                  key={week.id}
                  style={{
                    background: isCurrent
                      ? 'color-mix(in srgb, var(--brand) 5%, transparent)'
                      : idx % 2 === 0
                        ? 'transparent'
                        : 'color-mix(in srgb, var(--border) 20%, transparent)',
                  }}
                >
                  {/* Semana */}
                  <Td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span
                        style={{
                          fontWeight: isCurrent ? 700 : 600,
                          color: 'var(--text)',
                        }}
                      >
                        {week.label}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--muted)',
                          fontVariantNumeric: 'tabular-nums',
                          letterSpacing: '0.01em',
                        }}
                      >
                        {week.weekStart} → {week.weekEnd}
                      </span>
                    </div>
                  </Td>

                  {/* Estado */}
                  <Td>
                    {isCurrent ? (
                      <StatusChip tone="current" icon={CircleDot} label="Actual" />
                    ) : (
                      <StatusChip tone="archived" icon={CircleDashed} label="Archivada" />
                    )}
                  </Td>

                  {/* Insights */}
                  <Td align="right">
                    <Counter value={week.insightCount} icon={Lightbulb} />
                  </Td>

                  {/* Alertas */}
                  <Td align="right">
                    <Counter value={week.alertCount} icon={BellRing} />
                  </Td>

                  {/* Acciones */}
                  <Td align="right">
                    <ReportButton weekId={week.id} />
                  </Td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Helpers locales de presentacion
// ---------------------------------------------------------------------------

function Th({ children, align = 'left' }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <th
      style={{
        textAlign: align,
        padding: '12px 16px',
        fontSize: '0.7rem',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--muted)',
        borderBottom: '1px solid var(--border)',
        background: 'color-mix(in srgb, var(--border) 35%, transparent)',
        fontWeight: 700,
      }}
    >
      {children}
    </th>
  )
}

function Td({ children, align = 'left' }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <td
      style={{
        padding: '14px 16px',
        verticalAlign: 'middle',
        textAlign: align,
        borderBottom: '1px solid var(--border)',
        color: 'var(--text)',
      }}
    >
      {children}
    </td>
  )
}

type StatusTone = 'current' | 'archived'

function StatusChip({
  tone,
  icon: Icon,
  label,
}: {
  tone: StatusTone
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
  label: string
}) {
  const isCurrent = tone === 'current'
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: isCurrent ? 'var(--brand)' : 'var(--muted)',
        background: isCurrent
          ? 'color-mix(in srgb, var(--brand) 10%, var(--surface))'
          : 'color-mix(in srgb, var(--border) 30%, transparent)',
        border: `1px solid ${
          isCurrent
            ? 'color-mix(in srgb, var(--brand) 25%, var(--border))'
            : 'var(--border)'
        }`,
      }}
    >
      <Icon size={11} strokeWidth={2.2} aria-hidden="true" />
      {label}
    </span>
  )
}

/**
 * Botón "Ver informe" de cada fila.
 *
 * Comparte estilo para que visualmente sea indistinguible, pero bajo el capó
 * las semanas disponibles son `<Link>` real y las demás un `<button>` sin
 * acción. Se mantiene así hasta que el backend archive los informes.
 */
function ReportButton({ weekId }: { weekId: string }) {
  const available = AVAILABLE_WEEKS.has(weekId)
  const buttonStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: '0.78rem',
    fontWeight: 600,
    color: 'var(--brand)',
    background: 'color-mix(in srgb, var(--brand) 10%, var(--surface))',
    border: '1px solid color-mix(in srgb, var(--brand) 25%, var(--border))',
    textDecoration: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
  }

  if (available) {
    return (
      <Link href={`/dashboard/informe/${weekId}`} style={buttonStyle}>
        <FileText size={13} strokeWidth={2} aria-hidden="true" />
        Ver informe
        <ArrowRight size={12} strokeWidth={2.2} aria-hidden="true" />
      </Link>
    )
  }

  // Botón inerte: `type="button"` ya evita cualquier submit/navegación y al
  // no montar onClick el componente sigue siendo Server-renderable.
  return (
    <button
      type="button"
      title="Informe aún no archivado"
      style={buttonStyle}
    >
      <FileText size={13} strokeWidth={2} aria-hidden="true" />
      Ver informe
      <ArrowRight size={12} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}

function Counter({
  value,
  icon: Icon,
}: {
  value: number | undefined
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
}) {
  const hasValue = typeof value === 'number'
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        color: hasValue ? 'var(--text)' : 'var(--muted)',
        fontWeight: hasValue ? 700 : 500,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <Icon
        size={13}
        strokeWidth={1.9}
        aria-hidden="true"
      />
      {hasValue ? value : '—'}
    </span>
  )
}
