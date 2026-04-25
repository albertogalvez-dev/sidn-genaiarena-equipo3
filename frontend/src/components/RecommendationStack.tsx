import { Lightbulb } from 'lucide-react'
import styles from './blocks.module.css'

export type Urgency = 'low' | 'medium' | 'high'
export type Impact = 'low' | 'medium' | 'high'

export type Recommendation = {
  id: string
  title: string
  rationale?: string
  suggestedAction?: string
  impact?: Impact
  urgency?: Urgency
  area?: string
}

export type RecommendationStackProps = {
  recommendations?: Recommendation[]
  /** Titulo del bloque. */
  title?: string
}

const pill = (color: string): React.CSSProperties => ({
  fontSize: '0.7rem',
  fontWeight: 700,
  color,
  border: `1px solid ${color}`,
  borderRadius: '999px',
  padding: '2px 10px',
  whiteSpace: 'nowrap',
})

const urgencyColor: Record<Urgency, string> = {
  low: 'var(--muted)',
  medium: 'var(--warn)',
  high: 'var(--danger)',
}

const impactColor: Record<Impact, string> = {
  low: 'var(--muted)',
  medium: 'var(--brand)',
  high: 'var(--ok)',
}

/**
 * Pila de recomendaciones finales.
 *
 * Si no hay recomendaciones se muestra un estado vacio honesto. No se genera
 * texto automatico.
 */
export function RecommendationStack({
  recommendations,
  title = 'Recomendaciones',
}: RecommendationStackProps) {
  const has = Array.isArray(recommendations) && recommendations.length > 0

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h3 className={styles.panelTitle}>
          <Lightbulb size={16} strokeWidth={1.8} aria-hidden="true" />
          {title}
        </h3>
        {has ? (
          <span className={styles.panelMeta}>
            {recommendations!.length} recomendacion{recommendations!.length === 1 ? '' : 'es'}
          </span>
        ) : null}
      </header>

      {has ? (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '12px' }}>
          {recommendations!.map((r, idx) => (
            <li
              key={r.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '14px',
                padding: '14px 16px',
                background: 'var(--surface-2)',
                display: 'grid',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: 'var(--brand)',
                    letterSpacing: '0.04em',
                  }}
                >
                  #{String(idx + 1).padStart(2, '0')}
                </span>
                <h4
                  style={{
                    margin: 0,
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                    flex: 1,
                  }}
                >
                  {r.title}
                </h4>
                {r.impact ? (
                  <span style={pill(impactColor[r.impact])}>Impacto {r.impact}</span>
                ) : null}
                {r.urgency ? (
                  <span style={pill(urgencyColor[r.urgency])}>Urgencia {r.urgency}</span>
                ) : null}
              </div>
              {r.area ? (
                <small
                  style={{
                    color: 'var(--brand)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  {r.area}
                </small>
              ) : null}
              {r.rationale ? (
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                  {r.rationale}
                </p>
              ) : null}
              {r.suggestedAction ? (
                <p
                  style={{
                    margin: 0,
                    color: 'var(--text)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    lineHeight: 1.5,
                  }}
                >
                  Acción sugerida: <span style={{ fontWeight: 500 }}>{r.suggestedAction}</span>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <Lightbulb size={26} strokeWidth={1.5} />
          </div>
          <p className={styles.emptyTitle}>Recomendaciones pendientes</p>
          <p className={styles.emptyText}>
            Este bloque presentará 4-5 propuestas de activaciones y próximos pasos estratégicos a
            partir de los datos propios y de la competencia.
          </p>
        </div>
      )}
    </section>
  )
}
