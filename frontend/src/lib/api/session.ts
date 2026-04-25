import { cookies } from 'next/headers'
import { brandConfig } from '../../config/brand'
import {
  availableClients,
  getDefaultClient,
  resolveClient,
  type ClientDefinition,
} from '../../config/clients'
import type {
  Comparison,
  FilterScope,
  Frequency,
  Period,
} from './types'

/**
 * Deduce el cliente activo a partir de:
 *  1) cookie `bior-client` (si ha cambiado via ClientSwitcher y está habilitado).
 *  2) brandConfig.clientName (configurado por env).
 *  3) cliente por defecto del registry (BBVA).
 *
 * Si la cookie apunta a un cliente placeholder (enabled:false), se ignora y
 * se cae al cliente por defecto para no renderizar una portada a medias.
 */
export async function getActiveClient(): Promise<ClientDefinition | null> {
  const jar = await cookies()
  const fromCookie = resolveClient(jar.get('bior-client')?.value)
  if (fromCookie && fromCookie.enabled) return fromCookie

  const fromEnv = resolveClient(brandConfig.clientName)
  if (fromEnv && fromEnv.enabled) return fromEnv

  return getDefaultClient() ?? availableClients()[0] ?? null
}

const PERIOD_VALUES: readonly Period[] = ['last_week', 'last_month', 'last_quarter'] as const
const COMPARISON_VALUES: readonly Comparison[] = [
  'previous_period',
  'year_over_year',
] as const
const FREQUENCY_VALUES: readonly Frequency[] = ['daily', 'weekly', 'monthly'] as const

function coerce<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  if (value && (allowed as readonly string[]).includes(value)) return value as T
  return fallback
}

export type ScopeSearchParams = {
  period?: string
  comparison?: string
  frequency?: string
}

/**
 * Construye un FilterScope normalizado a partir de:
 *  - el cliente activo
 *  - los competidores configurados
 *  - los searchParams de la URL (periodo, comparativa, frecuencia)
 *
 * Esto es lo que se envia al backend cuando se invoque un endpoint analitico.
 */
export async function buildScope(
  searchParams?: ScopeSearchParams,
): Promise<FilterScope | null> {
  const client = await getActiveClient()
  if (!client) return null

  return {
    clientId: client.id,
    competitors: brandConfig.competitors,
    period: coerce(searchParams?.period, PERIOD_VALUES, 'last_week'),
    comparison: coerce(searchParams?.comparison, COMPARISON_VALUES, 'previous_period'),
    frequency: coerce(
      searchParams?.frequency,
      FREQUENCY_VALUES,
      brandConfig.deliveryFrequency.toLowerCase() === 'diaria' ? 'daily' : 'weekly',
    ),
  }
}
