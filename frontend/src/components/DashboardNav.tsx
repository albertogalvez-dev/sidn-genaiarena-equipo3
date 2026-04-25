'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { ClientSwitcher } from './ClientSwitcher'
import { brandConfig, CLIENT_FALLBACK } from '../config/brand'
import type { ClientDefinition } from '../config/clients'
import { MOCK_ALERTS } from '../data/mockAlerts'
import type { AlertItem, AlertSeverity } from './AlertList'

const severityColor: Record<AlertSeverity, string> = {
  info: 'var(--brand)',
  warn: 'var(--warn)',
  critical: 'var(--danger)',
}

const severityLabel: Record<AlertSeverity, string> = {
  info: 'Informativa',
  warn: 'Atención',
  critical: 'Crítica',
}

/**
 * Formateo ligero de la fecha ISO de la alerta en es-ES.
 * Ej: "2026-04-22T08:45:00Z" -> "22 abr · 10:45".
 * Se usa solo en el dropdown para no meter ruido en la card; la vista larga
 * (pagina /dashboard/alertas) sigue pintando el ISO crudo via AlertList.
 */
function formatAlertDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const day = d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
  const time = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  return `${day.replace('.', '')} · ${time}`
}

/**
 * Campana de alertas del topbar.
 *
 * Comportamiento segun el motor de monitorizacion:
 *  - `active`  → punto verde, suma alertas reales cuando exista backend.
 *  - `pending` → punto ambar, sin alertas todavia.
 *  - `inactive`→ punto rojo, monitorizacion desactivada.
 *
 * El dropdown pinta el mismo feed mockup que la página /dashboard/alertas
 * (importado desde src/data/mockAlerts). Cuando exista backend se reemplaza
 * por un fetch y ambos consumidores se enganchan al endpoint.
 */
function NotificationBell({ alerts = MOCK_ALERTS }: { alerts?: AlertItem[] }) {
  const [open, setOpen] = useState(false)
  const status = brandConfig.monitoringStatus
  const count = alerts.length
  const hasCount = count > 0

  const indicatorColor =
    status === 'active' ? 'var(--ok)' : status === 'inactive' ? 'var(--danger)' : 'var(--warn)'

  const indicatorLabel =
    status === 'active'
      ? 'Monitorización activa'
      : status === 'inactive'
        ? 'Monitorización inactiva'
        : 'Monitorización pendiente de activar'

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Alertas · ${indicatorLabel}`}
        title={`Alertas · ${indicatorLabel}`}
        style={{
          position: 'relative',
          border: '1px solid var(--border)',
          background: 'var(--surface-2)',
          color: 'var(--text)',
          borderRadius: 999,
          width: 36,
          height: 36,
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          transition: 'border-color 0.2s ease',
        }}
      >
        <Bell size={17} strokeWidth={2} aria-hidden="true" />

        {hasCount ? (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              minWidth: 18,
              height: 18,
              padding: '0 5px',
              borderRadius: 999,
              background: 'var(--danger)',
              color: '#fff',
              fontSize: '0.65rem',
              fontWeight: 700,
              lineHeight: '18px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 0 2px var(--surface)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {count > 99 ? '99+' : count}
          </span>
        ) : (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 2,
              right: 2,
              width: 8,
              height: 8,
              borderRadius: 999,
              background: indicatorColor,
              boxShadow: '0 0 0 2px var(--surface-2)',
            }}
          />
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            right: 0,
            width: 360,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            boxShadow: '0 16px 40px rgba(0,0,0,0.12)',
            overflow: 'hidden',
            zIndex: 50,
          }}
        >
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid var(--border)',
              fontWeight: 700,
              fontSize: '0.875rem',
              color: 'var(--text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span>Alertas{hasCount ? ` · ${count}` : ''}</span>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                color: indicatorColor,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {indicatorLabel}
            </span>
          </div>

          {hasCount ? (
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 8,
                display: 'grid',
                gap: 6,
                maxHeight: 360,
                overflowY: 'auto',
              }}
            >
              {alerts.map((a) => {
                const color = severityColor[a.severity]
                const label = severityLabel[a.severity]
                return (
                  <li
                    key={a.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'auto 1fr',
                      gap: 10,
                      alignItems: 'start',
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        background: color,
                        marginTop: 6,
                      }}
                    />
                    <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
                      <div
                        style={{
                          color: 'var(--text)',
                          fontWeight: 600,
                          fontSize: '0.82rem',
                          lineHeight: 1.3,
                        }}
                      >
                        {a.title}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.68rem',
                        }}
                      >
                        <span style={{ color, fontWeight: 700 }}>{label}</span>
                        {a.createdAt ? (
                          <span style={{ color: 'var(--muted)' }}>
                            {formatAlertDate(a.createdAt)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div
              style={{
                padding: 16,
                color: 'var(--muted)',
                fontSize: '0.85rem',
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              Sin alertas activas ahora mismo.
            </div>
          )}

          <div
            style={{
              padding: '10px 16px',
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
            }}
          >
            <Link
              href="/dashboard/alertas"
              onClick={() => setOpen(false)}
              style={{
                color: 'var(--brand)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.82rem',
              }}
            >
              Abrir centro de alertas →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export type DashboardNavProps = {
  /** Cliente monitorizado activo (resuelto server-side desde la cookie). */
  activeClient: ClientDefinition | null
  /** Clientes disponibles para seleccionar en el switcher. */
  options: ClientDefinition[]
}

export function DashboardNav({ activeClient, options }: DashboardNavProps) {
  const router = useRouter()

  const handleLogout = () => {
    document.cookie = 'bior-session=; path=/; max-age=0'
    router.push('/')
  }

  return (
    <div className="flex items-center gap-3">
      <ThemeToggle />
      <NotificationBell />
      <ClientSwitcher
        current={activeClient}
        options={options}
        fallbackLabel={CLIENT_FALLBACK}
      />
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-full px-3 py-1.5 text-sm font-semibold cursor-pointer"
        style={{
          border: '1px solid var(--border)',
          background: 'var(--surface-2)',
          color: 'var(--muted)',
        }}
      >
        Salir
      </button>
    </div>
  )
}
