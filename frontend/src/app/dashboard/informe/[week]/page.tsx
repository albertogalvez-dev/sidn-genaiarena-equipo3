import Link from 'next/link'
import { ArrowLeft, FileText, Sparkles, Target, Compass, Lightbulb, Building2 } from 'lucide-react'
import { formatWeekRangeEs } from '../../../../lib/history'
import { getActiveClient } from '../../../../lib/api/session'
import { CLIENT_REGISTRY } from '../../../../config/clients'
import { DEMO_REPORT } from '../../../../data/demoReport'
import blocks from '../../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Informe ejecutivo semanal.
 *
 * La ruta recibe la ISO del lunes como slug (ej. 2026-04-20). Tres estados
 * posibles en el mockup:
 *
 *  - `2026-04-13` → informe cerrado, se renderiza `DEMO_REPORT`.
 *  - `2026-04-20` → semana en curso, el agente todavía no ha entregado el
 *                    .md; se muestra un placeholder "en proceso".
 *  - cualquier otra → informe no disponible (archivo no conservado).
 *
 * Cuando el agente exponga un endpoint para servir el informe serializado
 * por semana, este shell se queda igual y solo cambia la fuente de datos.
 */

/** Semanas con informe cerrado (contenido listo). */
const COMPLETED_WEEKS = new Set(['2026-04-13'])

/** Semanas en curso: el agente aún no ha cerrado el análisis. */
const IN_PROGRESS_WEEKS = new Set(['2026-04-20'])

/** Convierte '2026-04-20' en Date local a mediodía (evita saltos de TZ). */
function parseIsoMonday(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const [, y, m, d] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0)
  return Number.isNaN(date.getTime()) ? null : date
}

export default async function InformePage({
  params,
}: {
  params: Promise<{ week: string }>
}) {
  const { week } = await params
  const activeClient = await getActiveClient()
  const clientName = activeClient?.name ?? ''

  const monday = parseIsoMonday(week)
  const sunday = monday ? new Date(monday) : null
  if (sunday) sunday.setDate(sunday.getDate() + 6)

  const label =
    monday && sunday ? formatWeekRangeEs(monday, sunday) : 'Semana no disponible'
  const completed = COMPLETED_WEEKS.has(week)
  const inProgress = IN_PROGRESS_WEEKS.has(week)

  return (
    <section style={{ display: 'grid', gap: '20px' }}>
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <FileText size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>
            Informe ejecutivo · {clientName}
          </h2>
        </div>
      </header>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Link
          href="/dashboard/historial"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 999,
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--muted)',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={13} strokeWidth={2} aria-hidden="true" />
          Volver al historial
        </Link>
        <span
          style={{
            fontSize: '0.88rem',
            color: 'var(--text)',
            fontWeight: 600,
          }}
        >
          {label}
        </span>
      </div>

      {completed ? (
        <ReportBody label={label} />
      ) : inProgress ? (
        <InProgressNotice label={label} />
      ) : (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xs)',
            padding: '28px 32px',
            textAlign: 'center',
            color: 'var(--muted)',
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, color: 'var(--text)' }}>
            Informe no disponible
          </p>
          <p style={{ margin: '6px 0 0', fontSize: '0.88rem', lineHeight: 1.55 }}>
            Solo está archivado el informe de la semana anterior.
          </p>
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Render del informe
// ---------------------------------------------------------------------------

/**
 * Aviso de semana en curso: el agente aún no ha cerrado el análisis de esta
 * semana. Se muestra una tarjeta limpia con mensaje explicativo en vez del
 * informe completo.
 */
function InProgressNotice({ label }: { label: string }) {
  return (
    <article
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xs)',
        padding: '40px 32px',
        display: 'grid',
        justifyItems: 'center',
        gap: 14,
        textAlign: 'center',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: 'color-mix(in srgb, var(--brand) 12%, var(--surface))',
          color: 'var(--brand)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <FileText size={22} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <div style={{ display: 'grid', gap: 6, maxWidth: 520 }}>
        <p
          style={{
            margin: 0,
            fontSize: '1.05rem',
            fontWeight: 700,
            color: 'var(--text)',
          }}
        >
          Informe en proceso
        </p>
        <p
          style={{
            margin: 0,
            fontSize: '0.92rem',
            lineHeight: 1.55,
            color: 'var(--muted)',
          }}
        >
          La {label.toLowerCase()} aún está en curso. El agente cerrará el
          análisis al terminar la semana y el informe ejecutivo se publicará
          automáticamente aquí el lunes siguiente.
        </p>
      </div>
      <Link
        href="/dashboard/informe/2026-04-13"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 14px',
          borderRadius: 999,
          fontSize: '0.82rem',
          fontWeight: 600,
          color: 'var(--brand)',
          background: 'color-mix(in srgb, var(--brand) 10%, var(--surface))',
          border: '1px solid color-mix(in srgb, var(--brand) 25%, var(--border))',
          textDecoration: 'none',
          marginTop: 6,
        }}
      >
        <FileText size={13} strokeWidth={2} aria-hidden="true" />
        Ver informe de la semana anterior
      </Link>
    </article>
  )
}

/**
 * Body principal del informe. Recibe solo la etiqueta de la semana y vuelca
 * el contenido de `DEMO_REPORT` en secciones tipográficas.
 */
function ReportBody({ label }: { label: string }) {
  return (
    <article
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xs)',
        padding: '28px 32px',
        display: 'grid',
        gap: 28,
      }}
    >
      <header style={{ display: 'grid', gap: 4 }}>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--brand)',
          }}
        >
          Reporte de estrategia digital de competidores
        </span>
        <h3
          style={{
            margin: 0,
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--text)',
            lineHeight: 1.25,
          }}
        >
          Informe de {label.toLowerCase()}
        </h3>
      </header>

      <Section icon={Sparkles} title="Resumen ejecutivo">
        <p style={paragraphStyle}>{DEMO_REPORT.summary}</p>
      </Section>

      <Section icon={Target} title="Hallazgos clave">
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
          {DEMO_REPORT.findings.map((f) => (
            <li
              key={f.title}
              style={{
                padding: '14px 16px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                display: 'grid',
                gap: 4,
              }}
            >
              <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.95rem' }}>
                {f.title}
              </span>
              <span style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                {f.detail}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section icon={Building2} title="Análisis detallado">
        <div style={{ display: 'grid', gap: 14 }}>
          {DEMO_REPORT.competitors.map((c, idx) => (
            <CompetitorCard key={c.clientId} competitor={c} index={idx + 1} />
          ))}
        </div>
      </Section>

      <Section icon={Compass} title="Conclusiones">
        <p style={paragraphStyle}>{DEMO_REPORT.conclusions}</p>
      </Section>

      <Section icon={Lightbulb} title="Recomendaciones">
        <ol
          style={{
            margin: 0,
            padding: 0,
            listStyle: 'none',
            counterReset: 'rec',
            display: 'grid',
            gap: 10,
          }}
        >
          {DEMO_REPORT.recommendations.map((r, idx) => (
            <li
              key={r.title}
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: 14,
                padding: '14px 16px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 12,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 999,
                  background: 'color-mix(in srgb, var(--brand) 15%, var(--surface))',
                  color: 'var(--brand)',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {idx + 1}
              </span>
              <div style={{ display: 'grid', gap: 4 }}>
                <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.95rem' }}>
                  {r.title}
                </span>
                <span style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {r.detail}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  )
}

const paragraphStyle: React.CSSProperties = {
  margin: 0,
  color: 'var(--text)',
  fontSize: '0.95rem',
  lineHeight: 1.65,
}

type IconComponent = React.ComponentType<{
  size?: number
  strokeWidth?: number
  'aria-hidden'?: boolean | 'true' | 'false'
}>

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: IconComponent
  title: string
  children: React.ReactNode
}) {
  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          aria-hidden="true"
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: 'color-mix(in srgb, var(--brand) 12%, var(--surface))',
            color: 'var(--brand)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={15} strokeWidth={2} aria-hidden="true" />
        </span>
        <h4
          style={{
            margin: 0,
            fontSize: '1.05rem',
            fontWeight: 700,
            color: 'var(--text)',
            letterSpacing: '-0.005em',
          }}
        >
          {title}
        </h4>
      </div>
      {children}
    </section>
  )
}

/**
 * Tarjeta por competidor dentro del análisis detallado. Usa el color de
 * marca del cliente del registry cuando está disponible, con fallback neutro.
 */
function CompetitorCard({
  competitor,
  index,
}: {
  competitor: (typeof DEMO_REPORT)['competitors'][number]
  index: number
}) {
  const brandColor =
    CLIENT_REGISTRY[competitor.clientId]?.brandColor ?? 'var(--brand)'

  return (
    <div
      style={{
        padding: '16px 18px',
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderLeft: `3px solid ${brandColor}`,
        borderRadius: 12,
        display: 'grid',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            color: 'var(--muted)',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '0.05em',
          }}
        >
          {String(index).padStart(2, '0')}
        </span>
        <h5
          style={{
            margin: 0,
            fontSize: '1rem',
            fontWeight: 700,
            color: 'var(--text)',
          }}
        >
          {competitor.name}
        </h5>
      </div>
      <ul
        style={{
          margin: 0,
          padding: 0,
          listStyle: 'none',
          display: 'grid',
          gap: 6,
        }}
      >
        {competitor.channels.map((ch) => (
          <li
            key={ch.channel}
            style={{
              display: 'grid',
              gridTemplateColumns: '84px 1fr',
              gap: 12,
              alignItems: 'baseline',
              fontSize: '0.88rem',
              lineHeight: 1.5,
            }}
          >
            <span
              style={{
                color: brandColor,
                fontWeight: 700,
                fontSize: '0.78rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {ch.channel}
            </span>
            <span style={{ color: 'var(--text)' }}>{ch.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
