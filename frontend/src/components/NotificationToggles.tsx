'use client'

import { useEffect, useState } from 'react'
import { BellRing, Mail, AlertTriangle, TrendingUp } from 'lucide-react'

/**
 * Lista de notificaciones configurables del panel Opciones.
 *
 * Hoy no hay endpoint `/preferences`, asi que las preferencias viven en
 * localStorage. Cuando el backend exponga la API de preferencias, basta con
 * sustituir el `read`/`write` por fetch; la UI no cambia.
 */

type ToggleId = 'bellAlerts' | 'weeklyEmail' | 'criticalEmail' | 'scoreShifts'

type ToggleDef = {
  id: ToggleId
  title: string
  description: string
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
  /** Si es true, el usuario no puede desactivarlo (feature nuclear del producto). */
  locked?: boolean
  lockedLabel?: string
  defaultOn: boolean
}

const TOGGLES: ToggleDef[] = [
  {
    id: 'bellAlerts',
    title: 'Alertas en la campanita',
    description:
      'Los movimientos relevantes de la competencia aparecen en el icono de la cabecera.',
    icon: BellRing,
    locked: true,
    lockedLabel: 'Siempre activo',
    defaultOn: true,
  },
  {
    id: 'weeklyEmail',
    title: 'Resumen semanal por correo',
    description:
      'Un correo los lunes con insights y alertas de la semana cerrada.',
    icon: Mail,
    defaultOn: true,
  },
  {
    id: 'criticalEmail',
    title: 'Alertas críticas por correo',
    description:
      'Aviso inmediato solo cuando un competidor ejecuta un movimiento grande (campaña, lanzamiento, crisis).',
    icon: AlertTriangle,
    defaultOn: false,
  },
  {
    id: 'scoreShifts',
    title: 'Cambios fuertes en el score',
    description:
      'Te avisa cuando un área (Web, Redes, Paid, Medios) sube o baja más de 0,5 puntos respecto a la semana anterior.',
    icon: TrendingUp,
    defaultOn: false,
  },
]

const STORAGE_KEY = 'bior-notifications'

type Prefs = Record<ToggleId, boolean>

function defaultPrefs(): Prefs {
  return TOGGLES.reduce((acc, t) => {
    acc[t.id] = t.defaultOn
    return acc
  }, {} as Prefs)
}

export function NotificationToggles() {
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs)
  const [mounted, setMounted] = useState(false)

  // Hydrate from localStorage on mount (evita mismatch de SSR). setState
  // síncrono aquí es correcto: localStorage sólo existe en cliente, así que
  // no podemos leerlo durante el render inicial.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Prefs>
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPrefs((p) => ({ ...p, ...parsed }))
      }
    } catch {
      // ignoramos storage corrupto; nos quedamos con defaults
    }
    setMounted(true)
  }, [])

  const toggle = (id: ToggleId) => {
    setPrefs((p) => {
      const next = { ...p, [id]: !p[id] }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // storage lleno o bloqueado: cambio queda solo en memoria
      }
      return next
    })
  }

  return (
    <ul
      role="list"
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'grid',
        gap: 8,
      }}
    >
      {TOGGLES.map((t) => {
        const Icon = t.icon
        const isOn = prefs[t.id]
        return (
          <li
            key={t.id}
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto 1fr auto',
              gap: 14,
              alignItems: 'center',
              padding: '14px 16px',
              background: 'color-mix(in srgb, var(--border) 10%, transparent)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-sm)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--brand)',
                background: 'color-mix(in srgb, var(--brand) 10%, var(--surface))',
                border: '1px solid color-mix(in srgb, var(--brand) 22%, var(--border))',
                flexShrink: 0,
              }}
            >
              <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text)' }}>
                {t.title}
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--muted)',
                  lineHeight: 1.45,
                }}
              >
                {t.description}
              </span>
            </div>

            {t.locked ? (
              <span
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '4px 10px',
                  borderRadius: 999,
                  color: 'var(--ok)',
                  border: '1px solid color-mix(in srgb, var(--ok) 40%, transparent)',
                  background: 'color-mix(in srgb, var(--ok) 10%, transparent)',
                  whiteSpace: 'nowrap',
                }}
              >
                {t.lockedLabel ?? 'Siempre activo'}
              </span>
            ) : (
              <button
                type="button"
                role="switch"
                aria-checked={mounted ? isOn : false}
                aria-label={`${isOn ? 'Desactivar' : 'Activar'} ${t.title}`}
                onClick={mounted ? () => toggle(t.id) : undefined}
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background:
                    mounted && isOn
                      ? 'color-mix(in srgb, var(--brand) 80%, var(--surface))'
                      : 'var(--surface-2)',
                  position: 'relative',
                  cursor: mounted ? 'pointer' : 'default',
                  padding: 0,
                  transition: 'background 0.18s ease, border-color 0.18s ease',
                  flexShrink: 0,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: 2,
                    left: mounted && isOn ? 22 : 2,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                    transition: 'left 0.18s ease',
                  }}
                />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
