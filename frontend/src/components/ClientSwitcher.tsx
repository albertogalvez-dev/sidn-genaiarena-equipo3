'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check, Circle } from 'lucide-react'
import type { ClientDefinition } from '../config/clients'

export type ClientSwitcherProps = {
  /** Cliente actualmente monitorizado. */
  current: ClientDefinition | null
  /** Clientes disponibles en la cuenta (el actual + posibles alternativas). */
  options: ClientDefinition[]
  /** Nombre neutro a mostrar si no hay cliente configurado. */
  fallbackLabel?: string
}

/**
 * Switcher de cliente monitorizado.
 *
 * Visualmente es un chip con logo + nombre del cliente activo. Al pulsar, abre
 * un dropdown con las marcas disponibles y permite cambiar. Hasta que exista
 * endpoint real, el cambio se persiste en cookie (bior-client) y dispara
 * recarga para que el backend server-side aplique el contexto.
 *
 * Cuando exista backend multi-tenant, la lista deberia venir de
 * GET /api/v1/clients y la seleccion activa de GET /api/v1/session.
 */
export function ClientSwitcher({
  current,
  options,
  fallbackLabel = 'Selecciona cliente',
}: ClientSwitcherProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (!rootRef.current) return
      if (!rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const activeName = current?.name ?? fallbackLabel

  function handleSelect(client: ClientDefinition) {
    // Clientes placeholder no se pueden activar: aparecen en la lista pero
    // no disparan cambio de cookie ni recarga.
    if (!client.enabled) return
    // Guardamos la selección en una cookie para que los Server Components la
    // lean en el próximo request. Es un event handler (no un efecto), así
    // que la mutación del DOM está permitida aunque la regla de React la
    // marque por conservadurismo.
    // eslint-disable-next-line react-hooks/immutability
    document.cookie = `bior-client=${client.id}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`
    setOpen(false)
    // Recarga para que Server Components lean la cookie actualizada.
    if (!current || current.id !== client.id) {
      window.location.reload()
    }
  }

  // Si solo hay un cliente habilitado y los demás son placeholders, el
  // switcher sigue siendo útil visualmente; solo lo bloqueamos cuando no hay
  // opciones en absoluto.
  const disabled = options.length === 0

  return (
    <div
      ref={rootRef}
      style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
    >
      <button
        type="button"
        onClick={() => (disabled ? undefined : setOpen((o) => !o))}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        title={
          disabled
            ? `Marca monitorizada: ${activeName}`
            : `Cambiar marca monitorizada (${activeName})`
        }
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          border: '1px solid var(--border)',
          borderRadius: 999,
          padding: '6px 12px',
          background: 'var(--surface-2)',
          color: 'var(--text)',
          cursor: disabled ? 'default' : 'pointer',
          fontSize: '0.82rem',
          fontWeight: 600,
          transition: 'border-color 0.15s ease, background 0.15s ease',
          minHeight: 36,
        }}
      >
        <span style={{ color: 'var(--text)' }}>{activeName}</span>
        {!disabled ? (
          <ChevronDown
            size={14}
            strokeWidth={2}
            aria-hidden="true"
            style={{
              color: 'var(--muted)',
              transform: open ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s ease',
            }}
          />
        ) : null}
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Marcas monitorizadas"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: 240,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            boxShadow: '0 16px 40px rgba(0,0,0,0.12)',
            padding: 6,
            zIndex: 60,
          }}
        >
          <div
            style={{
              padding: '8px 10px 6px',
              fontSize: '0.64rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--muted)',
            }}
          >
            Marca monitorizada
          </div>
          {options.map((client) => {
            const active = current?.id === client.id
            return (
              <button
                key={client.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(client)}
                title={`Activar ${client.name}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 10,
                  alignItems: 'center',
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid transparent',
                  borderRadius: 10,
                  background: active ? 'var(--surface-2)' : 'transparent',
                  color: 'var(--text)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.85rem',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    ;(e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-2)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    ;(e.currentTarget as HTMLButtonElement).style.background = 'transparent'
                  }
                }}
              >
                <span
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    minWidth: 0,
                  }}
                >
                  <strong
                    style={{
                      fontWeight: 600,
                      color: 'var(--text)',
                    }}
                  >
                    {client.name}
                  </strong>
                  <span style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>
                    {client.sector}
                  </span>
                </span>
                {active ? (
                  <Check size={14} strokeWidth={2} style={{ color: 'var(--brand)' }} />
                ) : (
                  <Circle size={10} strokeWidth={2} style={{ color: 'var(--border)' }} />
                )}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
