import { Users } from 'lucide-react'
import { EmbedCard } from '../../../components/EmbedCard'
import { TachometerCard } from '../../../components/TachometerCard'
import { InsightsCarousel } from '../../../components/InsightsCarousel'
import { CompetitorRankingCard } from '../../../components/CompetitorRankingCard'
import { getActiveClient } from '../../../lib/api'
import { getClientScore, getRankingEntries } from '../../../data/competitorScores'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Insights de Redes Sociales hardcodeados para el mockup (contexto BBVA).
 * Cuando el agente exponga `getSocialInsights(scope)` con datos reales,
 * se vuelve al patrón dinámico y se elimina este array.
 */
const MOCK_SOCIAL_INSIGHTS: string[] = [
  'Estamos muy cerca del liderazgo en Instagram, con un rendimiento ligeramente inferior al de Banco Sabadell a pesar de tener la misma frecuencia de publicación. Se debe analizar el contenido de Sabadell con más interacciones para identificar los temas y formatos (ej. Reels, carruseles) que impulsan su engagement y adaptar nuestra estrategia para superarlos.',
  'La paridad en el número de publicaciones entre todos los competidores demuestra que la clave del éxito no es la cantidad, sino la calidad y relevancia del contenido. Debemos experimentar con los formatos que mejor funcionan para el líder y realizar pruebas A/B para ver qué resuena más con nuestra audiencia y optimizar el engagement.',
  'Mantenemos una ventaja sólida y consistente sobre CaixaBank y Banco Santander, lo que consolida nuestra posición en el top 2. Es crucial mantener la calidad y consistencia actual para defender esta posición, mientras implementamos tácticas de análisis competitivo para alcanzar el primer puesto.',
]

/**
 * Pagina Social Media - MVP.
 *
 * Layout:
 *   1. Titulo (icono + "Redes Sociales").
 *   2. Fila de 3 tarjetas: tacometro del area + ranking vs competidores +
 *      carrusel de insights.
 *   3. Embed Looker con el informe completo (Facebook, LinkedIn, Instagram,
 *      TikTok: seguidores, engagement, compartidos, viralidad, frecuencia,
 *      territorios y share of voice).
 */
export default async function RedesSocialesPage() {
  const client = await getActiveClient()
  const clientId = client?.id ?? null
  const clientScore = getClientScore(clientId, 'social')
  const rankingEntries = getRankingEntries(clientId, 'social')

  const insightTexts = MOCK_SOCIAL_INSIGHTS

  return (
    <section style={{ display: 'grid', gap: '16px' }}>
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <Users size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Redes Sociales</h2>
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
          title="Redes Sociales"
          value={clientScore}
          subtitle="Índice competitivo (0–10)"
        />

        <CompetitorRankingCard
          title="Ranking Redes Sociales"
          entries={rankingEntries}
        />

        <InsightsCarousel
          title="Insights Redes Sociales"
          items={insightTexts}
          autoAdvanceMs={6500}
          emptyLabel="El agente aún no ha publicado insights de Redes Sociales."
        />
      </div>

      {/* Embed Looker - URL hardcodeada para el mockup; cuando exista backend
           multi-cliente se resuelve desde scope/config. */}
      <div id="informe-redes-sociales">
        <EmbedCard
          slotId="social.looker"
          title="Informe Redes Sociales"
          description="Visualización completa del área social (Looker Studio)."
          src="https://datastudio.google.com/embed/u/0/reporting/3e86aed7-6805-46f2-95eb-45e88e042e0b/page/p_ig3xdxk02d"
          height={780}
        />
      </div>
    </section>
  )
}
