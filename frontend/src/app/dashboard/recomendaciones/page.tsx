import { Lightbulb } from 'lucide-react'
import { EmbedCard } from '../../../components/EmbedCard'
import { RecommendationStack } from '../../../components/RecommendationStack'
import { SectionHeader } from '../../../components/SectionHeader'
import { buildScope, getRecommendations, type ScopeSearchParams } from '../../../lib/api'
import styles from '../page.module.css'

export const dynamic = 'force-dynamic'

export default async function RecomendacionesPage({
  searchParams,
}: {
  searchParams?: Promise<ScopeSearchParams>
}) {
  const sp = (await searchParams) ?? {}
  const scope = await buildScope(sp)
  const result = scope
    ? await getRecommendations(scope)
    : ({ status: 'empty', reason: 'not_configured' } as const)

  const recs = result.status === 'ok' ? result.data.items : []

  return (
    <section style={{ display: 'grid', gap: '20px' }}>
      <SectionHeader
        icon={Lightbulb}
        title="Recomendaciones"
        description="Conclusiones accionables del informe: oportunidades, riesgos y próximos pasos estratégicos derivados del benchmark multi-competidor."
        coverage={result.status === 'ok' ? 'partial' : 'pending'}
        note={
          result.status === 'empty' && result.reason === 'not_configured'
            ? 'Conecta BIOR_API_BASE_URL y define el endpoint /recommendations para activar este módulo.'
            : result.status === 'error'
              ? `No se pudo consultar el backend (${result.message}).`
              : undefined
        }
      />

      <section className={styles.grid}>
        <div className={styles.span12}>
          <RecommendationStack
            title="Recomendaciones finales (4-5 por ciclo)"
            recommendations={recs}
          />
        </div>

        <div className={styles.span12}>
          <EmbedCard
            slotId="recomendaciones.finales"
            title="Visualización complementaria"
            description="Opcional: cuadro Looker con matriz impacto/urgencia o ranking de acciones."
            src={process.env.EMBED_RECOMENDACIONES_FINALES}
            height={320}
          />
        </div>
      </section>
    </section>
  )
}
