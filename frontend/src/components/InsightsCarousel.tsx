'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Sparkles } from 'lucide-react'

export type InsightsCarouselProps = {
  /** Titulo visible de la tarjeta. */
  title: string
  /** Lista de textos de insights (se muestran de uno en uno). */
  items: string[]
  /** Indice inicial visible (default: 0). */
  initialIndex?: number
  /** Milisegundos entre avances automaticos. Omitir para no auto-avanzar. */
  autoAdvanceMs?: number
  /** Texto cuando `items` esta vacio. */
  emptyLabel?: string
}

/**
 * Tarjeta de insights que rota entre varios titulares con transicion suave.
 *
 * - Si hay >= 2 items y `autoAdvanceMs` esta definido, rota sola.
 * - Los puntitos debajo permiten saltar a un insight concreto.
 * - Con 0 items, muestra un placeholder honesto (sin generar mock).
 */
export function InsightsCarousel({
  title,
  items,
  initialIndex = 0,
  autoAdvanceMs,
  emptyLabel = 'Insights pendientes de conexion con el agente.',
}: InsightsCarouselProps) {
  const [active, setActive] = useState(initialIndex)
  const [displayed, setDisplayed] = useState(initialIndex)
  const [previous, setPrevious] = useState<number | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const enterFrameRef = useRef<number | null>(null)

  const total = items.length

  const advance = useCallback(() => {
    setActive((prev) => (prev + 1) % total)
  }, [total])

  // Auto-avance
  useEffect(() => {
    if (!autoAdvanceMs || total <= 1) return
    const id = setInterval(advance, autoAdvanceMs)
    return () => clearInterval(id)
  }, [advance, autoAdvanceMs, total])

  // Transicion cuando cambia el indice activo. setState síncrono en este
  // efecto es intencional: orquestamos la transición (previous → displayed)
  // como reacción a un cambio externo de `active`, no como derivado puro.
  useEffect(() => {
    if (active === displayed || total <= 1) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrevious(displayed)
    setDisplayed(active)
    setIsTransitioning(true)
    enterFrameRef.current = window.requestAnimationFrame(() => {
      setIsTransitioning(false)
    })
    endTimerRef.current = setTimeout(() => {
      setPrevious(null)
      endTimerRef.current = null
    }, 260)
    return () => {
      if (endTimerRef.current) {
        clearTimeout(endTimerRef.current)
        endTimerRef.current = null
      }
      if (enterFrameRef.current !== null) {
        window.cancelAnimationFrame(enterFrameRef.current)
        enterFrameRef.current = null
      }
    }
  }, [active, displayed, total])

  useEffect(() => {
    return () => {
      if (endTimerRef.current) clearTimeout(endTimerRef.current)
      if (enterFrameRef.current !== null) window.cancelAnimationFrame(enterFrameRef.current)
    }
  }, [])

  const isEmpty = total === 0

  return (
    <section
      aria-label={title}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        boxShadow: 'var(--shadow-xs)',
        minHeight: '100%',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color: 'var(--text)',
        }}
      >
        <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" color="var(--brand)" />
        <h3
          style={{
            margin: 0,
            fontSize: '0.82rem',
            fontWeight: 700,
            letterSpacing: '0.02em',
          }}
        >
          {title}
        </h3>
      </header>

      <div
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          minHeight: '5.5em',
        }}
      >
        {isEmpty ? (
          <p
            style={{
              margin: 0,
              fontSize: '0.85rem',
              color: 'var(--muted)',
              lineHeight: 1.5,
            }}
          >
            {emptyLabel}
          </p>
        ) : (
          <>
            {previous !== null ? (
              <p
                aria-hidden="true"
                style={{
                  margin: 0,
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.9rem',
                  lineHeight: 1.45,
                  color: 'var(--text)',
                  opacity: isTransitioning ? 1 : 0,
                  transform: isTransitioning ? 'translateY(0)' : 'translateY(-6px)',
                  transition:
                    'opacity 0.2s cubic-bezier(0.4, 0, 0, 1), transform 0.26s cubic-bezier(0.4, 0, 0, 1)',
                }}
              >
                {items[previous]}
              </p>
            ) : null}

            <p
              aria-live="polite"
              style={{
                margin: 0,
                fontSize: '0.9rem',
                lineHeight: 1.45,
                color: 'var(--text)',
                opacity: isTransitioning ? 0 : 1,
                transform: isTransitioning ? 'translateY(6px)' : 'translateY(0)',
                transition:
                  'opacity 0.2s cubic-bezier(0.4, 0, 0, 1), transform 0.26s cubic-bezier(0.4, 0, 0, 1)',
              }}
            >
              {items[displayed]}
            </p>
          </>
        )}
      </div>

      {total > 1 ? (
        <div
          role="tablist"
          aria-label="Navegar insights"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          {items.map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Insight ${index + 1} de ${total}`}
              onClick={() => setActive(index)}
              style={{
                width: 7,
                height: 7,
                padding: 0,
                borderRadius: 999,
                border: 'none',
                cursor: 'pointer',
                background:
                  index === active
                    ? 'var(--brand)'
                    : 'color-mix(in srgb, var(--muted) 55%, transparent)',
                transition: 'background 0.15s ease, transform 0.15s ease',
              }}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
