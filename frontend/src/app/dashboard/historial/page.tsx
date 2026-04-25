import { History } from 'lucide-react'
import { HistoryTable } from '../../../components/HistoryTable'
import {
  buildScope,
  getAlerts,
  getOverviewInsights,
  type ScopeSearchParams,
} from '../../../lib/api'
import { buildHistoryWeeks } from '../../../lib/history'
import { brandConfig } from '../../../config/brand'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Pagina Historial.
 *
 * Lista las ultimas 8 semanas (Lun-Dom). La fila actual lleva datos reales
 * (contadores de /insights y /alerts + enlace al Overview); las anteriores
 * se marcan "Archivo pendiente" porque el backend no guarda snapshots por
 * semana todavia.
 *
 * Cuando Sergiu exponga GET /history?client=<id>, se sustituye buildHistoryWeeks
 * por la llamada al endpoint; HistoryTable no cambia.
 */
export default async function HistorialPage({
  searchParams,
}: {
  searchParams?: Promise<ScopeSearchParams>
}) {
  const sp = (await searchParams) ?? {}
  const scope = await buildScope(sp)

  const [insightsResult, alertsResult] = scope
    ? await Promise.all([getOverviewInsights(scope), getAlerts(scope)])
    : [
        { status: 'empty', reason: 'not_configured' } as const,
        { status: 'empty', reason: 'not_configured' } as const,
      ]

  const currentInsightCount =
    insightsResult.status === 'ok' ? insightsResult.data.items.length : undefined
  const currentAlertCount =
    alertsResult.status === 'ok' ? alertsResult.data.items.length : undefined

  const weeks = buildHistoryWeeks({
    weeks: 8,
    currentLabel: brandConfig.reportDateCut || undefined,
    currentInsightCount,
    currentAlertCount,
  })

  return (
    <section style={{ display: 'grid', gap: '16px' }}>
      {/* Cabecera minimalista */}
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <History size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Historial</h2>
        </div>
      </header>

      {/* Contexto breve */}
      <p
        style={{
          margin: 0,
          color: 'var(--muted)',
          fontSize: '0.88rem',
          lineHeight: 1.55,
          maxWidth: 720,
        }}
      >
        Histórico de informes semanales.
      </p>

      <HistoryTable weeks={weeks} />
    </section>
  )
}
