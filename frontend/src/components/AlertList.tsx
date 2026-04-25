import { Bell } from 'lucide-react'
import styles from './blocks.module.css'

export type AlertSeverity = 'info' | 'warn' | 'critical'

export type AlertItem = {
  id: string
  title: string
  detail?: string
  severity: AlertSeverity
  createdAt?: string
}

export type AlertListProps = {
  /** Alertas a mostrar. Si el array esta vacio, se muestra un estado neutro. */
  alerts?: AlertItem[]
  /** Si es true, se indica que el motor de alertas aun no esta configurado. */
  notConfigured?: boolean
  /** Titulo del bloque. */
  title?: string
  /** Limite visible. */
  max?: number
}

const severityStyles: Record<AlertSeverity, { color: string; label: string }> = {
  info: { color: 'var(--brand)', label: 'Informativa' },
  warn: { color: 'var(--warn)', label: 'Atención' },
  critical: { color: 'var(--danger)', label: 'Critica' },
}

/**
 * Lista de alertas reutilizable.
 *
 * Tres estados:
 *  - `notConfigured`: el motor de alertas aun no esta activo.
 *  - alerts vacio: todo en orden (sin alertas activas).
 *  - alerts con elementos: lista real.
 */
export function AlertList({
  alerts,
  notConfigured = false,
  title = 'Alertas activas',
  max = 10,
}: AlertListProps) {
  const hasAlerts = !notConfigured && Array.isArray(alerts) && alerts.length > 0
  const visible = hasAlerts ? alerts!.slice(0, max) : []

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h3 className={styles.panelTitle}>
          <Bell size={16} strokeWidth={1.8} aria-hidden="true" />
          {title}
        </h3>
        {hasAlerts ? (
          <span className={styles.panelMeta}>
            {alerts!.length} alerta{alerts!.length === 1 ? '' : 's'}
          </span>
        ) : null}
      </header>

      {notConfigured ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <Bell size={26} strokeWidth={1.5} />
          </div>
          <p className={styles.emptyTitle}>Motor de alertas no configurado</p>
          <p className={styles.emptyText}>
            Cuando la monitorización esté activa, este centro recibirá las señales detectadas en
            competidores y en el dominio propio: nuevas campañas paid, cambios en landings,
            menciones relevantes y apariciones en medios externos.
          </p>
        </div>
      ) : hasAlerts ? (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '8px' }}>
          {visible.map((a) => {
            const s = severityStyles[a.severity]
            return (
              <li
                key={a.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: '12px',
                  alignItems: 'center',
                  padding: '10px 12px',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  background: 'var(--surface-2)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '999px',
                    background: s.color,
                  }}
                />
                <div>
                  <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.88rem' }}>
                    {a.title}
                  </div>
                  {a.detail ? (
                    <div style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: '2px' }}>
                      {a.detail}
                    </div>
                  ) : null}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '2px',
                  }}
                >
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: s.color }}>
                    {s.label}
                  </span>
                  {a.createdAt ? (
                    <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{a.createdAt}</span>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <Bell size={26} strokeWidth={1.5} />
          </div>
          <p className={styles.emptyTitle}>Sin alertas activas</p>
          <p className={styles.emptyText}>
            No se han detectado señales relevantes en el período vigente.
          </p>
        </div>
      )}
    </section>
  )
}
