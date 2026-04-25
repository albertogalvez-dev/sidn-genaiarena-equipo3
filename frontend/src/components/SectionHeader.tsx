import type { LucideIcon } from 'lucide-react'
import { brandConfig, DATE_FALLBACK } from '../config/brand'
import styles from './blocks.module.css'

type Coverage = 'full' | 'partial' | 'pending'

export type SectionHeaderProps = {
  /** Titulo del modulo (SEO, ORM, ...). */
  title: string
  /** Descripcion corta. */
  description: string
  /** Fecha de corte explicita. Si se omite usa brandConfig.reportDateCut. */
  dateCut?: string
  /** Estado de cobertura de datos para este modulo. */
  coverage?: Coverage
  /** Nota secundaria sobre fuentes o alcance. */
  note?: string
  /** Icono opcional lucide para ilustrar el modulo. */
  icon?: LucideIcon
}

const coverageLabel: Record<Coverage, { text: string; color: string }> = {
  full: { text: 'Cobertura completa', color: 'var(--ok)' },
  partial: { text: 'Cobertura parcial', color: 'var(--warn)' },
  pending: { text: 'Pendiente de fuentes', color: 'var(--muted)' },
}

/**
 * Cabecera reutilizable para cada pagina de modulo.
 */
export function SectionHeader({
  title,
  description,
  dateCut,
  coverage = 'pending',
  note,
  icon: Icon,
}: SectionHeaderProps) {
  const effectiveDate = dateCut || brandConfig.reportDateCut || DATE_FALLBACK
  const cov = coverageLabel[coverage]

  return (
    <header className={styles.sectionHeader}>
      <div className={styles.sectionHeaderTop}>
        {Icon ? (
          <div className={styles.sectionHeaderIcon} aria-hidden="true">
            <Icon size={20} strokeWidth={1.7} />
          </div>
        ) : null}
        <h2 className={styles.sectionHeaderTitle}>{title}</h2>
      </div>
      <div className={styles.sectionHeaderBadges}>
        <span
          className={styles.badge}
          style={{
            color: cov.color,
            background: `color-mix(in srgb, ${cov.color} 10%, transparent)`,
          }}
        >
          {cov.text}
        </span>
        <span className={`${styles.badge} ${styles.badgeMuted}`}>Corte: {effectiveDate}</span>
      </div>
      <p className={styles.sectionHeaderDesc}>{description}</p>
      {note ? <p className={styles.sectionHeaderNote}>{note}</p> : null}
    </header>
  )
}
