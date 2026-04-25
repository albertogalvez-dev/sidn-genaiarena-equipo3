import {
  Settings,
  Mail,
  Building2,
  Users,
  Calendar,
  BellRing as BellRingIcon,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react'
import { NotificationToggles } from '../../../components/NotificationToggles'
import { brandConfig, CLIENT_FALLBACK } from '../../../config/brand'
import { getActiveClient } from '../../../lib/api/session'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Pagina Opciones - MVP.
 *
 * Pantalla de configuracion del informe. Cuatro bloques:
 *   1. Contexto del benchmark (marca, competidores, frecuencia).
 *   2. Notificaciones - toggles locales (localStorage). Se sincronizaran con
 *      la cuenta cuando el backend exponga /preferences.
 *   3. Apariencia - selector claro/oscuro (sincronizado con ThemeToggle).
 *   4. Entrega por correo - se programa desde Looker Studio (link directo).
 *
 * Nada pide un endpoint nuevo: las preferencias viven en el navegador y el
 * envio recurrente sigue siendo cosa de Looker.
 */
export default async function OpcionesPage() {
  const activeClient = await getActiveClient()
  const client = activeClient?.name || CLIENT_FALLBACK
  const competitors = activeClient?.competitors ?? []
  const sector = activeClient?.sector ?? ''
  const frequency = brandConfig.deliveryFrequency || 'Semanal'
  const overviewLookerUrl = process.env.EMBED_OVERVIEW_LOOKER_URL

  return (
    <section style={{ display: 'grid', gap: 20 }}>
      {/* Cabecera minimalista, mismo patron que Historial */}
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <Settings size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Opciones</h2>
        </div>
      </header>

      {/* --- 1) Tu benchmark -------------------------------------------- */}
      <Panel
        icon={ShieldCheck}
        title="Tu benchmark"
        description="Marca monitorizada, competidores incluidos y ritmo del informe."
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 12,
          }}
        >
          <InfoCard
            icon={Building2}
            label="Marca monitorizada"
            value={client}
            hint={sector || 'Sector por configurar'}
          />
          <InfoCard
            icon={Users}
            label="Competidores"
            value={
              competitors.length > 0
                ? `${competitors.length} marca${competitors.length === 1 ? '' : 's'}`
                : 'Pendiente'
            }
            chips={competitors}
          />
          <InfoCard
            icon={Calendar}
            label="Frecuencia de entrega"
            value={frequency}
          />
        </div>
      </Panel>

      {/* --- 2) Notificaciones ------------------------------------------ */}
      <Panel
        icon={BellRingIcon}
        title="Notificaciones"
        description="Decide qué avisos quieres recibir y por dónde."
      >
        <NotificationToggles />
      </Panel>

      {/* --- 3) Entrega por correo -------------------------------------- */}
      <Panel
        icon={Mail}
        title="Entrega por correo"
        description="El envío recurrente del informe se programa desde Looker Studio."
      >
        <ol
          style={{
            margin: 0,
            paddingLeft: 18,
            color: 'var(--text)',
            fontSize: '0.85rem',
            lineHeight: 1.7,
          }}
        >
          <li>Abre el informe ejecutivo en Looker Studio.</li>
          <li>
            Pulsa <strong>Compartir → Programar envío</strong>.
          </li>
          <li>Elige destinatarios, día y hora de entrega.</li>
        </ol>
        {overviewLookerUrl ? (
          <a
            href={overviewLookerUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              alignSelf: 'flex-start',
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
            }}
          >
            Abrir el informe en Looker
            <ExternalLink size={13} strokeWidth={2} aria-hidden="true" />
          </a>
        ) : (
          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            El enlace directo a Looker aparecerá aquí cuando se configure el despliegue.
          </span>
        )}
      </Panel>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Helpers locales de presentacion
// ---------------------------------------------------------------------------

function Panel({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <article
      style={{
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--surface)',
        padding: '20px 22px',
        boxShadow: 'var(--shadow-xs)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <header style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <h3
          style={{
            margin: 0,
            fontSize: '1rem',
            fontWeight: 600,
            color: 'var(--text)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
          {title}
        </h3>
        {description ? (
          <p
            style={{
              margin: 0,
              color: 'var(--muted)',
              fontSize: '0.82rem',
              lineHeight: 1.5,
            }}
          >
            {description}
          </p>
        ) : null}
      </header>
      {children}
    </article>
  )
}

function InfoCard({
  icon: Icon,
  label,
  value,
  hint,
  chips,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
  label: string
  value: string
  hint?: string
  chips?: string[]
}) {
  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        background: 'color-mix(in srgb, var(--border) 10%, transparent)',
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <span
        style={{
          fontSize: '0.66rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--muted)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Icon size={12} strokeWidth={1.9} aria-hidden="true" /> {label}
      </span>
      <strong style={{ fontSize: '1rem', color: 'var(--text)', lineHeight: 1.3 }}>
        {value}
      </strong>
      {chips && chips.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {chips.map((c) => (
            <span
              key={c}
              style={{
                fontSize: '0.72rem',
                padding: '3px 9px',
                borderRadius: 999,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-2)',
              }}
            >
              {c}
            </span>
          ))}
        </div>
      ) : null}
      {hint ? (
        <span style={{ fontSize: '0.72rem', color: 'var(--muted)', lineHeight: 1.45 }}>
          {hint}
        </span>
      ) : null}
    </div>
  )
}
