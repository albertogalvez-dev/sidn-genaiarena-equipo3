import { LayoutDashboard } from 'lucide-react'
import { EmbedCard } from '../../../components/EmbedCard'
import { InsightPanel, type Insight } from '../../../components/InsightPanel'
import { AlertList } from '../../../components/AlertList'
import { MOCK_ALERTS } from '../../../data/mockAlerts'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Insights ejecutivos hardcodeados (contexto BBVA).
 *
 * Los 3 insights los redacta el agente a partir del benchmark semanal. Mientras
 * el agente no exponga un endpoint estable de "insights ejecutivos", se fijan
 * aquí para que la pagina sea coherente con el resto del mockup (web-seo y
 * redes-sociales siguen el mismo patron). Cuando haya endpoint, se sustituye
 * por el fetch y el componente InsightPanel no cambia.
 */
const MOCK_OVERVIEW_INSIGHTS: Insight[] = [
  {
    id: 'overview.seo.sabadell-backlinks',
    area: 'SEO',
    text: 'Banco Sabadell lidera en todas las métricas SEO, especialmente en dominios de referencia, lo que indica que una estrategia sólida de link building es crucial para el tráfico orgánico en este sector. Se debe priorizar una campaña de obtención de backlinks de calidad para aumentar la autoridad del dominio y reducir la brecha con el líder.',
  },
  {
    id: 'overview.social.tiktok-diversificacion',
    area: 'Redes sociales',
    text: 'Se observa que el competidor líder, Banco Sabadell, tiene un alto engagement tanto en YouTube como en TikTok, mientras que el resto se concentra en YouTube. Esto demuestra el éxito de una estrategia diversificada para alcanzar distintas audiencias. Se recomienda iniciar una campaña piloto en TikTok para explorar un nuevo segmento demográfico y reducir la dependencia de una única plataforma.',
  },
  {
    id: 'overview.seo.jerarquia-estable',
    area: 'SEO',
    text: 'El rendimiento SEO muestra una jerarquía estable (Sabadell > BBVA > Santander > CaixaBank), sugiriendo que el liderazgo es resultado de un esfuerzo a largo plazo. La brecha del 32% en tráfico entre el primero y el último evidencia una ventaja consolidada. Es necesario auditar en profundidad la estrategia de contenidos y palabras clave de Banco Sabadell para identificar y adaptar sus tácticas más efectivas.',
  },
]

/**
 * Overview - MVP minimalista.
 *
 * La pagina compone, sin headers ruidosos:
 *   1. Titulo "Overview" (icono + texto).
 *   2. Informe Looker ejecutivo (URL hardcodeada).
 *   3. Insights ejecutivos (mockup) + alertas destacadas (mockup).
 *
 * Las alertas se leen del feed mockup compartido (src/data/mockAlerts) para
 * mantener coherencia con la campanita y /dashboard/alertas. Cuando el
 * backend exponga POST /alerts con el feed real, los tres consumidores se
 * enganchan al endpoint.
 */
export default async function OverviewPage() {
  return (
    <section style={{ display: 'grid', gap: '16px' }}>
      {/* 1. Cabecera minimalista: solo icono + "Overview" */}
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <LayoutDashboard size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Overview</h2>
        </div>
      </header>

      {/* 2. Informe Looker ejecutivo pegado debajo del titulo, sin cabecera.
             URL hardcodeada para el mockup; cuando exista backend multi-cliente
             se resuelve desde scope/config. */}
      <EmbedCard
        slotId="overview.looker"
        title="Informe ejecutivo"
        description="Panel Looker Studio con los KPIs de Web & SEO, Redes Sociales, Paid Media y Medios Externos & ORM."
        src="https://datastudio.google.com/embed/reporting/081eb9f6-72e8-439a-94af-1b855f670018/page/16mvF"
        height={760}
        hideHeader
      />

      {/* 3. Insights ejecutivos como tarjetas en grid */}
      <InsightPanel
        title="Insights ejecutivos"
        insights={MOCK_OVERVIEW_INSIGHTS}
        layout="grid"
      />

      {/* 4. Alertas destacadas (feed mockup compartido con la campanita) */}
      <AlertList
        title="Alertas destacadas"
        alerts={MOCK_ALERTS}
        max={5}
      />
    </section>
  )
}
