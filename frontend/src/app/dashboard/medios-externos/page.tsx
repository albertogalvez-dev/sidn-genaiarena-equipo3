import { Newspaper } from 'lucide-react'
import { EmbedCard } from '../../../components/EmbedCard'
import { TachometerCard } from '../../../components/TachometerCard'
import { InsightsCarousel } from '../../../components/InsightsCarousel'
import { CompetitorRankingCard } from '../../../components/CompetitorRankingCard'
import {
  buildScope,
  getActiveClient,
  getMediaOrmInsights,
  type ScopeSearchParams,
} from '../../../lib/api'
import { getClientScore, getRankingEntries } from '../../../data/competitorScores'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Pagina Medios Externos & ORM - MVP.
 *
 * Categoria consolidada que agrupa medios externos (apariciones en prensa,
 * tono, tematicas, top menciones por alcance) y ORM (reputacion online:
 * sentimiento agregado, reviews, menciones sociales con impacto reputacional).
 *
 * Layout:
 *   1. Titulo (icono + "Medios Externos & ORM").
 *   2. Fila de 3 tarjetas: tacometro del area + ranking vs competidores +
 *      carrusel de insights.
 *   3. Embed Looker con el informe completo. URL principal en
 *      `EMBED_MEDIA_LOOKER_URL`; si existe `EMBED_ORM_LOOKER_URL` se usa como
 *      fallback.
 */
export default async function MediosExternosPage({
  searchParams,
}: {
  searchParams?: Promise<ScopeSearchParams>
}) {
  const sp = (await searchParams) ?? {}
  const [scope, client] = await Promise.all([buildScope(sp), getActiveClient()])
  const clientId = client?.id ?? null
  const clientScore = getClientScore(clientId, 'mediaOrm')
  const rankingEntries = getRankingEntries(clientId, 'mediaOrm')

  const insightsResult = scope
    ? await getMediaOrmInsights(scope)
    : ({ status: 'empty', reason: 'not_configured' } as const)

  const insightTexts =
    insightsResult.status === 'ok'
      ? insightsResult.data.items.map((i) => i.text)
      : []

  const embedUrl =
    process.env.EMBED_MEDIA_LOOKER_URL || process.env.EMBED_ORM_LOOKER_URL

  return (
    <section style={{ display: 'grid', gap: '16px' }}>
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <Newspaper size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Medios Externos & ORM</h2>
        </div>
      </header>

      {/* Fila de 3 tarjetas: score + ranking + carrusel insights */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 16,
          alignItems: 'stretch',
        }}
      >
        <TachometerCard
          title="Medios Externos & ORM"
          value={clientScore}
          subtitle="Índice competitivo (0–10)"
        />

        <CompetitorRankingCard
          title="Ranking Medios Externos & ORM"
          entries={rankingEntries}
        />

        <InsightsCarousel
          title="Insights Medios Externos & ORM"
          items={insightTexts}
          autoAdvanceMs={6500}
          emptyLabel="El agente aún no ha publicado insights de Medios Externos & ORM."
        />
      </div>

      {/* Embed Looker */}
      <div id="informe-medios-externos">
        <EmbedCard
          slotId="media-orm.looker"
          title="Informe Medios Externos & ORM"
          description="Visualización completa de medios externos y reputación online (Looker Studio)."
          src={embedUrl}
          height={780}
        />
      </div>
    </section>
  )
}
