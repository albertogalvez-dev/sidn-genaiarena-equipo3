'use client'

import { SlidersHorizontal } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'
import styles from './blocks.module.css'

export type FilterOption<T extends string = string> = {
  /** Valor serializado en la URL (ej. 'last_week'). */
  value: T
  /** Etiqueta visible al usuario. */
  label: string
}

export type FilterBarProps = {
  /** Opciones de periodo (se mapean a ?period=<value>). */
  periodOptions?: FilterOption[]
  /** Opciones de comparativa (se mapean a ?comparison=<value>). */
  comparisonOptions?: FilterOption[]
  /** Opciones de frecuencia (se mapean a ?frequency=<value>). */
  frequencyOptions?: FilterOption[]
  /** Competidores visibles (chips). Solo informativo. */
  competitors?: string[]
  /** Nota al final de la barra. Si se omite y no hay opciones, usamos copy por defecto. */
  note?: string
}

/**
 * Barra de filtros globales del dashboard.
 *
 * Los filtros se serializan como query params (`?period=...&comparison=...&frequency=...`)
 * para que las paginas Server Component los reciban en `searchParams` y los
 * traduzcan a un `FilterScope` con `buildScope`.
 *
 * Si una opcion no se pasa en props, el select se muestra deshabilitado con
 * el placeholder correspondiente (esta vista conserva la intencion de filtro
 * aun cuando el backend todavia no lo soporte).
 */
export function FilterBar({
  periodOptions,
  comparisonOptions,
  frequencyOptions,
  competitors,
  note,
}: FilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams?.toString() ?? '')
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    const query = params.toString()
    const target = query ? `${pathname}?${query}` : pathname
    startTransition(() => {
      router.replace(target, { scroll: false })
    })
  }

  const currentPeriod = searchParams?.get('period') ?? periodOptions?.[0]?.value ?? ''
  const currentComparison =
    searchParams?.get('comparison') ?? comparisonOptions?.[0]?.value ?? ''
  const currentFrequency =
    searchParams?.get('frequency') ?? frequencyOptions?.[0]?.value ?? ''

  const renderSelect = (
    key: 'period' | 'comparison' | 'frequency',
    current: string,
    options: FilterOption[] | undefined,
    placeholder: string,
  ) => (
    <select
      disabled={!options || options.length === 0}
      className={styles.filterSelect}
      aria-label={placeholder}
      value={current}
      onChange={(event) => updateParam(key, event.target.value)}
    >
      {!options || options.length === 0 ? (
        <option>{placeholder}</option>
      ) : (
        options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))
      )}
    </select>
  )

  return (
    <div className={styles.filterBar}>
      <span className={styles.filterLabel}>
        <SlidersHorizontal size={13} strokeWidth={2} aria-hidden="true" />
        Filtros
      </span>

      {renderSelect('period', currentPeriod, periodOptions, 'Periodo')}
      {renderSelect('comparison', currentComparison, comparisonOptions, 'Comparativa')}
      {renderSelect('frequency', currentFrequency, frequencyOptions, 'Frecuencia')}

      {competitors && competitors.length > 0 ? (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {competitors.map((c) => (
            <span key={c} className={styles.filterChip}>
              {c}
            </span>
          ))}
        </div>
      ) : (
        <span className={styles.filterChip}>Competidores no configurados</span>
      )}

      {note ? <span className={styles.filterNote}>{note}</span> : null}
    </div>
  )
}
