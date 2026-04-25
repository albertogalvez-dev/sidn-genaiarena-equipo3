/**
 * Configuracion centralizada del informe.
 *
 * Aquí viven los textos y flags del producto (nombre, título, fecha del corte,
 * frecuencia, feature flags...). Lo específico del cliente (nombre, sector,
 * tagline, competidores, hero) vive en `src/config/clients.ts` y se resuelve
 * por cookie en `getActiveClient`.
 */

export type MonitoringStatus = 'active' | 'pending' | 'inactive'

export type BrandConfig = {
  /** Nombre del producto (BIOR). */
  brandName: string
  /** Titulo del informe. */
  reportTitle: string
  /** Fecha de corte del informe. */
  reportDateCut: string
  /** Ultimo refresh de datos. */
  lastRefresh: string
  /** Frecuencia de entrega prevista (Semanal / Diaria / Mensual). */
  deliveryFrequency: string
  /** Feature flag para el chat flotante. */
  featureChat: boolean
  /** Estado del motor de monitorizacion. Hardcodeado en 'active'. */
  monitoringStatus: MonitoringStatus

  /**
   * @deprecated Use el cliente activo resuelto por `getActiveClient`.
   * Se mantiene porque session.ts todavía lo consulta como fallback.
   */
  clientName: string
  /**
   * @deprecated Mantenido para compatibilidad con session.ts.
   * Los competidores reales los trae el cliente activo.
   */
  competitors: string[]
  /**
   * @deprecated Mantenido para compatibilidad con el switcher que permite
   * filtrar la lista por ids via NEXT_PUBLIC_CLIENTS.
   */
  clientIds: string[]
}

const str = (value: string | undefined, fallback = ''): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback

const bool = (value: string | undefined): boolean =>
  typeof value === 'string' && ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase())

const list = (value: string | undefined): string[] =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    : []

export const brandConfig: BrandConfig = {
  brandName: str(process.env.NEXT_PUBLIC_BRAND_NAME, 'BIOR'),
  reportTitle: str(
    process.env.NEXT_PUBLIC_REPORT_TITLE,
    'Informe de monitorización de competencia',
  ),
  // Valores hardcodeados para el mockup: la portada muestra la semana actual
  // y una fecha de refresco reciente en lugar de "pendiente".
  reportDateCut: str(
    process.env.NEXT_PUBLIC_REPORT_DATE_CUT,
    'Semana del 20 al 26 de abril de 2026',
  ),
  lastRefresh: str(process.env.NEXT_PUBLIC_LAST_REFRESH, '23 de abril de 2026, 09:00'),
  deliveryFrequency: str(process.env.NEXT_PUBLIC_DELIVERY_FREQUENCY, 'Semanal'),
  featureChat: bool(process.env.NEXT_PUBLIC_FEATURE_CHAT),
  // Monitorización hardcodeada como 'active' para que el pulse de la portada
  // aparezca en verde.
  monitoringStatus: 'active',

  // Legacy. Los consumidores nuevos deben usar `getActiveClient` del session
  // helper. Aquí dejamos BBVA como fallback.
  clientName: 'BBVA',
  competitors: ['Santander', 'Sabadell', 'CaixaBank'],
  clientIds: list(process.env.NEXT_PUBLIC_CLIENTS),
}

/** Label neutro cuando no hay cliente configurado. */
export const CLIENT_FALLBACK = 'Marca no configurada'

/** Texto corto para cuando falta la fecha de corte. */
export const DATE_FALLBACK = 'Fecha de corte pendiente'
