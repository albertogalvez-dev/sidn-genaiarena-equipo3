import { Sparkles } from 'lucide-react'
import styles from './blocks.module.css'

export type Insight = {
  id: string
  text: string
  /** Opcional: area de negocio a la que aplica el insight. */
  area?: string
}

export type InsightPanelProps = {
  /** Insights a mostrar. Si esta vacio o undefined, el panel muestra estado vacio. */
  insights?: Insight[]
  /** Titulo del panel. */
  title?: string
  /**
   * Layout de las tarjetas.
   *  - `list`: columna unica (default, usado en paneles laterales).
   *  - `grid`: rejilla responsiva con minmax(260px, 1fr) - insights como cards
   *     destacados encima del informe Looker.
   */
  layout?: 'list' | 'grid'
}

/**
 * Panel para insights ejecutivos.
 *
 * - Si se reciben insights, se muestran como tarjetas.
 * - Si no, se muestra un estado vacio honesto.
 *
 * Nunca genera texto automatico mock.
 */
export function InsightPanel({
  insights,
  title = 'Insights ejecutivos',
  layout = 'list',
}: InsightPanelProps) {
  const hasInsights = Array.isArray(insights) && insights.length > 0
  const listGrid =
    layout === 'grid'
      ? {
          listStyle: 'none' as const,
          margin: 0,
          padding: 0,
          display: 'grid' as const,
          gap: '12px',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        }
      : {
          listStyle: 'none' as const,
          margin: 0,
          padding: 0,
          display: 'grid' as const,
          gap: '10px',
        }

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h3 className={styles.panelTitle}>
          <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
          {title}
        </h3>
        {hasInsights ? (
          <span className={styles.panelMeta}>
            {insights!.length} insight{insights!.length === 1 ? '' : 's'}
          </span>
        ) : null}
      </header>

      {hasInsights ? (
        <ul style={listGrid}>
          {insights!.map((i) => (
            <li
              key={i.id}
              style={{
                border: '1px solid color-mix(in srgb, var(--border) 50%, transparent)',
                borderRadius: '12px',
                padding: '12px 14px',
                background: 'var(--surface-2)',
                color: 'var(--text)',
                lineHeight: 1.5,
                fontSize: '0.9rem',
              }}
            >
              {i.area ? (
                <small
                  style={{
                    display: 'block',
                    color: 'var(--brand)',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    marginBottom: '4px',
                  }}
                >
                  {i.area}
                </small>
              ) : null}
              {i.text}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <Sparkles size={24} strokeWidth={1.6} />
          </div>
          <p className={styles.emptyTitle}>Insights pendientes de conexión</p>
          <p className={styles.emptyText}>
            Este panel se alimentará con las conclusiones ejecutivas cuando la capa analítica esté
            disponible.
          </p>
        </div>
      )}
    </section>
  )
}
