'use client'

import { useState } from 'react'
import { LookerSkeleton } from './LookerSkeleton'

/**
 * Estado operativo de un slot de embed.
 *
 * - `available`: hay URL configurada, se renderiza iframe normalmente.
 * - `reserved`: slot definido pero sin URL aun. Se muestra placeholder honesto.
 * - `pending`: slot cuyo tipo de visual todavia no esta decidido.
 * - `disabled`: slot apagado a proposito (p.ej. por feature flag).
 */
export type SlotStatus = 'available' | 'reserved' | 'pending' | 'disabled'

export type EmbedCardProps = {
  /** Titulo del bloque visible al usuario. */
  title: string
  /** Descripcion corta debajo del titulo. */
  description: string
  /** URL del embed. Si falta, el slot pasa a estado reservado/pendiente. */
  src?: string
  /** Altura en px del iframe / placeholder. */
  height?: number
  /** Identificador estable del slot (util para trazar que cuadro va aqui). */
  slotId?: string
  /** Fuerza un estado concreto. Si se omite, se deduce a partir de `src`. */
  status?: SlotStatus
  /** Equipo o persona responsable de rellenar este slot. */
  owner?: string
  /** Nota interna (no se muestra en UI final, queda como data-attr). */
  notes?: string
  /** Si es true, oculta la cabecera (titulo + descripcion). */
  hideHeader?: boolean
}

/** Deduce el estado del slot a partir de las props. */
function resolveStatus(status: SlotStatus | undefined, src: string | undefined): SlotStatus {
  if (status) return status
  if (src && src.trim().length > 0) return 'available'
  return 'reserved'
}

function Placeholder({
  status,
  title,
  slotId,
  owner,
  height,
}: {
  status: SlotStatus
  title: string
  slotId?: string
  owner?: string
  height: number
}) {
  const copyByStatus: Record<SlotStatus, { headline: string; detail: string }> = {
    available: {
      headline: 'Embed no disponible',
      detail: 'Revisa la variable EMBED_* correspondiente.',
    },
    reserved: {
      headline: `Slot reservado para ${title}`,
      detail: 'Pendiente de asignacion de cuadro externo.',
    },
    pending: {
      headline: `${title} pendiente de definicion`,
      detail: 'Este bloque se habilitara cuando el cuadro este listo.',
    },
    disabled: {
      headline: `${title} deshabilitado`,
      detail: 'Slot apagado temporalmente.',
    },
  }

  const { headline, detail } = copyByStatus[status]

  return (
    <div
      className="embed-card__placeholder"
      style={{ height }}
      data-slot-id={slotId}
      data-slot-status={status}
    >
      <span>{headline}</span>
      <small>{detail}</small>
      {owner ? <small style={{ opacity: 0.7 }}>Responsable: {owner}</small> : null}
    </div>
  )
}

export function EmbedCard({
  title,
  description,
  src,
  height = 230,
  slotId,
  status,
  owner,
  notes,
  hideHeader = false,
}: EmbedCardProps) {
  const [loaded, setLoaded] = useState(false)
  const resolved = resolveStatus(status, src)

  return (
    <article
      className="embed-card"
      data-slot-id={slotId}
      data-slot-status={resolved}
      data-slot-notes={notes}
    >
      {hideHeader ? null : (
        <header className="embed-card__header">
          <h3>{title}</h3>
          <p>{description}</p>
        </header>
      )}

      {resolved === 'available' && src ? (
        <div className="relative" style={{ height }}>
          {!loaded && <LookerSkeleton height={height} label={title} />}
          <iframe
            className="embed-card__frame"
            title={title}
            src={src}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height,
              opacity: loaded ? 1 : 0,
              transition: 'opacity 0.4s ease',
            }}
            loading="lazy"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          />
        </div>
      ) : resolved === 'reserved' ? (
        <LookerSkeleton height={height} label={title} />
      ) : (
        <Placeholder
          status={resolved}
          title={title}
          slotId={slotId}
          owner={owner}
          height={height}
        />
      )}
    </article>
  )
}
