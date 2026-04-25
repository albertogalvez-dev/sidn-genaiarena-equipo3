import styles from './blocks.module.css'

export type KpiSlot = {
  id: string
  label: string
  /** Valor a mostrar. Si es undefined, se muestra un placeholder neutro. */
  value?: string | number
  /** Unidad opcional (%, k€, pts...). */
  unit?: string
  /** Delta respecto al periodo anterior. Se muestra si se pasa. */
  delta?: string
  /** Semantica del delta. */
  deltaTone?: 'up' | 'down' | 'flat'
}

export type KpiStripProps = {
  slots: KpiSlot[]
}

const toneColor: Record<NonNullable<KpiSlot['deltaTone']>, string> = {
  up: 'var(--ok)',
  down: 'var(--danger)',
  flat: 'var(--muted)',
}

/**
 * Fila horizontal de KPIs ejecutivos.
 *
 * Cada slot puede venir sin valor: en ese caso se muestra un guion en lugar
 * de inventar datos. El layout (label + espacio reservado) queda listo para
 * cuando los KPIs reales esten disponibles.
 */
export function KpiStrip({ slots }: KpiStripProps) {
  return (
    <div className={styles.kpiStrip}>
      {slots.map((slot) => {
        const hasValue = slot.value !== undefined && slot.value !== null && slot.value !== ''
        return (
          <div key={slot.id} className={styles.kpiCard}>
            <span className={styles.kpiLabel}>{slot.label}</span>
            <div className={styles.kpiValueRow}>
              <span className={`${styles.kpiValue} ${hasValue ? '' : styles.empty}`}>
                {hasValue ? String(slot.value) : '—'}
              </span>
              {slot.unit && hasValue ? (
                <span className={styles.kpiUnit}>{slot.unit}</span>
              ) : null}
            </div>
            {slot.delta ? (
              <span
                className={styles.kpiDelta}
                style={{ color: toneColor[slot.deltaTone ?? 'flat'] }}
              >
                {slot.delta}
              </span>
            ) : (
              <span className={`${styles.kpiDelta} ${styles.empty}`}>Delta pendiente</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
