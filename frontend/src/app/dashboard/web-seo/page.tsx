import { Globe } from 'lucide-react'
import { EmbedCard } from '../../../components/EmbedCard'
import { TachometerCard } from '../../../components/TachometerCard'
import { InsightsCarousel } from '../../../components/InsightsCarousel'
import { CompetitorRankingCard } from '../../../components/CompetitorRankingCard'
import { getActiveClient } from '../../../lib/api'
import { getClientScore, getRankingEntries } from '../../../data/competitorScores'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Insights de Web & SEO hardcodeados para el mockup (contexto BBVA).
 * Cuando el agente exponga `getWebSeoInsights(scope)` con datos reales,
 * se vuelve al patrón dinámico y se elimina este array.
 */
const MOCK_WEB_SEO_INSIGHTS: string[] = [
  'CaixaBank genera un tráfico orgánico similar al nuestro con menor autoridad de dominio, lo que indica que su estrategia de contenidos es más efectiva. Debemos realizar un análisis de "brecha de contenido" para identificar las palabras clave que ellos posicionan y nosotros no, y crear contenido para capturar ese tráfico.',
  'Nuestro liderazgo se basa en una autoridad de dominio superior, construida sobre dominios de referencia de alta calidad. Para mantener esta ventaja competitiva, debemos continuar la estrategia de link building enfocada en calidad y realizar auditorías periódicas para eliminar enlaces tóxicos que puedan devaluar nuestro perfil.',
  'La estrategia de Banc Sabadell (alto volumen de backlinks, bajo tráfico) valida nuestro enfoque en la calidad sobre la cantidad. Debemos usar este caso para reforzar internamente nuestra estrategia y reportar no solo métricas de volumen, sino de eficiencia (tráfico por dominio de referencia) para demostrar el valor de nuestro enfoque.',
]

/**
 * Pagina Web & SEO - MVP.
 *
 * Layout:
 *   1. Titulo (icono + "Web & SEO").
 *   2. Fila de 3 tarjetas: tacometro del area + teaser del informe +
 *      carrusel de insights.
 *   3. Embed Looker con el informe completo.
 *
 * El tacometro queda en estado "Pendiente de datos" hasta que el backend
 * exponga el score por area (hoy la numerologia solo vive dentro del informe
 * Looker). Cuando se cablee un endpoint tipo /scores, se le pasa `value`.
 */
export default async function WebSeoPage() {
  const client = await getActiveClient()
  const clientId = client?.id ?? null
  const clientScore = getClientScore(clientId, 'webSeo')
  const rankingEntries = getRankingEntries(clientId, 'webSeo')

  const insightTexts = MOCK_WEB_SEO_INSIGHTS

  // URL del Looker Studio hardcodeada para el mockup. Se mantiene el fallback
  // a variables de entorno por si en un deploy distinto se quiere sobreescribir.
  const embedUrl =
    process.env.EMBED_WEB_SEO_LOOKER_URL ||
    process.env.EMBED_SEO_LOOKER_URL ||
    process.env.EMBED_WEB_LOOKER_URL ||
    'https://datastudio.google.com/embed/reporting/dc43e664-57e2-481f-9cdd-66a3446feec8/page/p_pt4khzo02d'

  return (
    <section style={{ display: 'grid', gap: '16px' }}>
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <Globe size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Web & SEO</h2>
        </div>
      </header>

      {/* Fila de 3 tarjetas: score + teaser informe + carrusel insights */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 16,
          alignItems: 'stretch',
        }}
      >
        <TachometerCard
          title="Web & SEO"
          value={clientScore}
          subtitle="Índice competitivo (0–10)"
        />

        <CompetitorRankingCard
          title="Ranking Web & SEO"
          entries={rankingEntries}
        />

        <InsightsCarousel
          title="Insights Web & SEO"
          items={insightTexts}
          autoAdvanceMs={6500}
          emptyLabel="El agente aún no ha publicado insights de Web & SEO."
        />
      </div>

      {/* Embed Looker */}
      <div id="informe-web-seo">
        <EmbedCard
          slotId="web-seo.looker"
          title="Informe Web & SEO"
          description="Visualización completa de la categoría Web & SEO (Looker Studio)."
          src={embedUrl}
          height={780}
        />
      </div>
    </section>
  )
}
