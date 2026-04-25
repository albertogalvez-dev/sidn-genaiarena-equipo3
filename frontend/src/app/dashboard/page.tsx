import Link from 'next/link'
import Image from 'next/image'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  Calendar,
  RefreshCw,
  Sparkles,
  Lightbulb,
  LayoutDashboard,
  Users,
  Megaphone,
  Globe,
  Newspaper,
  Bell,
  History,
  Settings,
  Building2,
} from 'lucide-react'
import { brandConfig, CLIENT_FALLBACK, DATE_FALLBACK } from '../../config/brand'
import { getActiveClient } from '../../lib/api/session'
import { Greeting } from '../../components/Greeting'
import blocks from '../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

const previewModules: Array<{ icon: LucideIcon; label: string; href: string }> = [
  { icon: LayoutDashboard, label: 'Overview',   href: '/dashboard/overview' },
  { icon: Globe,           label: 'Web & SEO',  href: '/dashboard/web-seo' },
  { icon: Users,           label: 'Redes',      href: '/dashboard/redes-sociales' },
  { icon: Megaphone,       label: 'Paid',       href: '/dashboard/ad-paid' },
  { icon: Newspaper,       label: 'Medios/ORM', href: '/dashboard/medios-externos' },
  { icon: History,         label: 'Historial',  href: '/dashboard/historial' },
  { icon: Settings,        label: 'Opciones',   href: '/dashboard/opciones' },
  { icon: Bell,            label: 'Alertas',    href: '/dashboard/alertas' },
]

const monitoringLabel: Record<typeof brandConfig.monitoringStatus, string> = {
  active: 'Monitorización activa',
  pending: 'Monitorización pendiente de configurar',
  inactive: 'Monitorización inactiva',
}

/**
 * Saludo dinamico segun la hora local en Europa/Madrid.
 *  - 06:00-13:59 → Buenos dias
 *  - 14:00-20:59 → Buenas tardes
 *  - 21:00-05:59 → Buenas noches
 * La pagina tiene `dynamic = 'force-dynamic'`, asi que se recalcula en cada request.
 */
function getSaludoMadrid(): string {
  const hourStr = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    hour12: false,
  }).format(new Date())
  const hour = Number(hourStr)
  if (hour >= 6 && hour < 14) return 'Buenos días'
  if (hour >= 14 && hour < 21) return 'Buenas tardes'
  return 'Buenas noches'
}

export default async function Dashboard() {
  const activeClient = await getActiveClient()
  const client = activeClient?.name || CLIENT_FALLBACK
  const dateCut = brandConfig.reportDateCut || DATE_FALLBACK
  const refresh = brandConfig.lastRefresh
  const competitors = activeClient?.competitors ?? []
  const status = brandConfig.monitoringStatus
  const statusText = monitoringLabel[status]
  const tagline = activeClient?.tagline ?? ''
  const sector = activeClient?.sector ?? ''
  const frequency = brandConfig.deliveryFrequency || 'Semanal'
  const saludo = getSaludoMadrid()

  // Imagen hero específica del cliente activo (servida desde /public).
  const heroImage = activeClient?.heroImage || '/jessiegarciasmith-madrid-1999645.jpg'

  // ID de la semana actual (ISO del lunes) para enlazar al informe.
  // Coherente con lo que genera buildHistoryWeeks en /dashboard/historial.
  const now = new Date()
  const day = now.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(now)
  monday.setDate(now.getDate() + diff)
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
  const currentWeekId = `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`

  return (
    <section style={{ display: 'grid', gap: '28px' }}>
      <div className={blocks.cover}>
        <div className={blocks.coverMain}>
          <span className={blocks.coverKicker}>
            <Sparkles size={12} strokeWidth={2.4} aria-hidden="true" />
            {brandConfig.brandName} · Panel competitivo
          </span>
          <h1 className={blocks.coverTitle}>
            <Greeting initial={saludo} />, {client}
          </h1>
          <p className={blocks.coverClient}>
            Aquí tienes tu resumen competitivo de {sector || 'sector'} frente a{' '}
            <strong>{competitors.length > 0 ? competitors.join(', ') : 'la competencia'}</strong>
            {tagline ? <span style={{ color: 'var(--muted)' }}> · {tagline}</span> : null}
          </p>

          <div className={blocks.coverStats}>
            <div className={blocks.coverStat}>
              <span className={blocks.coverStatValue}>4</span>
              <span className={blocks.coverStatLabel}>Áreas</span>
            </div>
            <div className={blocks.coverStat}>
              <span className={blocks.coverStatValue}>
                {competitors.length > 0 ? competitors.length : '—'}
              </span>
              <span className={blocks.coverStatLabel}>Competidores</span>
            </div>
            <div className={blocks.coverStat}>
              <span className={blocks.coverStatValue}>{frequency}</span>
              <span className={blocks.coverStatLabel}>Frecuencia</span>
            </div>
          </div>

          <div className={blocks.coverChips}>
            <span className={blocks.coverChip}>
              <Calendar size={13} strokeWidth={1.9} aria-hidden="true" />
              Corte: {dateCut}
            </span>
            <span className={blocks.coverChip}>
              <RefreshCw size={13} strokeWidth={1.9} aria-hidden="true" />
              {refresh ? `Actualizado: ${refresh}` : 'Actualizado: pendiente'}
            </span>
            {sector ? (
              <span className={blocks.coverChip}>
                <Building2 size={13} strokeWidth={1.9} aria-hidden="true" />
                Sector: {sector}
              </span>
            ) : null}
          </div>

          <div className={blocks.coverActions}>
            <Link href="/dashboard/overview" className={blocks.coverPrimary}>
              Ver resumen ejecutivo
              <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </Link>
            {/*
              "Recomendaciones finales" apunta ahora al informe ejecutivo
              semanal (mismo destino que "Ver informe" del historial). El
              contenido de recomendaciones se integrará dentro de ese informe
              cuando llegue el .md del agente.
            */}
            <Link
              href={`/dashboard/informe/${currentWeekId}`}
              className={blocks.coverSecondary}
            >
              <Lightbulb size={15} strokeWidth={1.9} aria-hidden="true" />
              Recomendaciones finales
            </Link>
          </div>
        </div>

        <div className={blocks.coverPreview}>
          <div
            className={blocks.coverPreviewHeader}
            style={{ justifyContent: 'flex-end' }}
          >
            <span className={blocks.coverPreviewTitle}>Módulos del informe</span>
          </div>

          {/* Hero visual del sector (servido desde /public). */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
            }}
          >
            <Image
              src={heroImage}
              alt={`Imagen del sector ${sector || 'cliente'}`}
              fill
              priority
              sizes="(max-width: 1100px) 100vw, 45vw"
              style={{ objectFit: 'cover' }}
            />
          </div>

          <div className={blocks.coverModules}>
            {previewModules.map(({ icon: Icon, label, href }) => (
              <Link
                key={label}
                href={href}
                className={blocks.coverModule}
                aria-label={`Ir a ${label}`}
                title={`Ir a ${label}`}
              >
                <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
                <span className={blocks.coverModuleLabel}>{label}</span>
              </Link>
            ))}
          </div>
          <div className={blocks.coverPreviewFooter}>
            <span
              className={blocks.coverPreviewPulse}
              data-status={status}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
