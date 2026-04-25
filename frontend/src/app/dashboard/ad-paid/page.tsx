import { Megaphone } from 'lucide-react'
import { EmbedCard } from '../../../components/EmbedCard'
import { TachometerCard } from '../../../components/TachometerCard'
import { InsightsCarousel } from '../../../components/InsightsCarousel'
import { CompetitorRankingCard } from '../../../components/CompetitorRankingCard'
import {
  buildScope,
  getActiveClient,
  getPaidInsights,
  type ScopeSearchParams,
} from '../../../lib/api'
import { getClientScore, getRankingEntries } from '../../../data/competitorScores'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Pagina Paid Media - MVP.
 *
 * Layout:
 *   1. Titulo (icono + "Paid Media").
 *   2. Fila de 3 tarjetas: tacometro del area + ranking vs competidores +
 *      carrusel de insights.
 *   3. Embed Looker con el informe completo (inversion estimada en Google Ads,
 *      META y TikTok, gap de keywords pagadas, creatividades, CPC estimado,
 *      ad pressure, VVR y sentiment de los ad copies). URL en
 *      `EMBED_PAID_LOOKER_URL`.
 */
export default async function AdPaidPage({
  searchParams,
}: {
  searchParams?: Promise<ScopeSearchParams>
}) {
  const sp = (await searchParams) ?? {}
  const [scope, client] = await Promise.all([buildScope(sp), getActiveClient()])
  const clientId = client?.id ?? null
  const clientScore = getClientScore(clientId, 'paid')
  const rankingEntries = getRankingEntries(clientId, 'paid')

  const insightsResult = scope
    ? await getPaidInsights(scope)
    : ({ status: 'empty', reason: 'not_configured' } as const)

  const insightTexts =
    insightsResult.status === 'ok'
      ? insightsResult.data.items.map((i) => i.text)
      : []

  return (
    <section style={{ display: 'grid', gap: '16px' }}>
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <Megaphone size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Paid Media</h2>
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
          title="Paid Media"
          value={clientScore}
          subtitle="Índice competitivo (0–10)"
        />

        <CompetitorRankingCard
          title="Ranking Paid Media"
          entries={rankingEntries}
        />

        <InsightsCarousel
          title="Insights Paid Media"
          items={insightTexts}
          autoAdvanceMs={6500}
          emptyLabel="El agente aún no ha publicado insights de Paid Media."
        />
      </div>

      {/* Embed Looker */}
      <div id="informe-paid-media">
        <EmbedCard
          slotId="paid.looker"
          title="Informe Paid Media"
          description="Visualización completa del área de publicidad pagada (Looker Studio)."
          src={process.env.EMBED_PAID_LOOKER_URL}
          height={780}
        />
      </div>
    </section>
  )
}
