/**
 * Snapshot de scores competitivos por banco y area (0-10).
 *
 * Origen: `[SIDN #3] BBDD.xlsx`, hoja `ia_ranking_sectores`. Los valores son
 * la MEDIA de la ultima semana disponible (ventana 2026-04-17 -> 2026-04-23,
 * con 4 snapshots diarios por banco dentro de esa ventana: 17, 18, 22, 23).
 * Es lo que pinta el dashboard por defecto: "indice competitivo de la ultima
 * semana".
 *
 * Esto es un PUENTE hasta que el backend exponga `POST /scores` devolviendo
 * el valor agregado segun el `FilterScope` (cliente, periodo, comparativa).
 * Cuando exista el endpoint, este modulo se reemplaza por una llamada a
 * `fetchApi('/scores', { body: scope })`.
 *
 * Formato alineado con el Excel original:
 *   - rrss       -> social
 *   - web_seo    -> webSeo
 *   - paid_media -> paid
 *   - news_orm   -> mediaOrm
 */

export type AreaKey = 'webSeo' | 'social' | 'paid' | 'mediaOrm'

/**
 * IDs de banco normalizados (coinciden con `ClientDefinition.id` del registry
 * cuando corresponde: bbva, santander, caixabank).
 */
export type BankKey = 'bbva' | 'santander' | 'sabadell' | 'caixabank'

/**
 * Fecha de corte de la semana agregada (ultimo dia de la ventana de 7 dias).
 * Se usa en la UI si hace falta mostrar "Datos a <fecha>".
 */
export const SCORES_SNAPSHOT_DATE = '2026-04-23'
/** Rango cerrado [desde, hasta] de la ventana semanal agregada. */
export const SCORES_WEEK_RANGE = { from: '2026-04-17', to: '2026-04-23' } as const

/**
 * Media de la ultima semana por banco y area (ventana 2026-04-17 -> 2026-04-23).
 * Valores redondeados a 2 decimales. Los 4 bancos vienen del Excel; si en el
 * futuro entra Bankinter, se anade aqui una vez Adri lo ingeste.
 */
export const SCORES_SNAPSHOT: Record<BankKey, Record<AreaKey, number>> = {
  bbva:      { webSeo: 9.68, social: 9.36, paid: 9.76, mediaOrm: 6.66 },
  santander: { webSeo: 9.52, social: 9.56, paid: 7.97, mediaOrm: 7.58 },
  sabadell:  { webSeo: 9.24, social: 6.44, paid: 8.35, mediaOrm: 4.70 },
  caixabank: { webSeo: 8.15, social: 4.21, paid: 8.33, mediaOrm: 7.70 },
}

/** Nombre visible de cada banco (el que ve el usuario). */
export const BANK_LABELS: Record<BankKey, string> = {
  bbva: 'BBVA',
  santander: 'Santander',
  sabadell: 'Banco Sabadell',
  caixabank: 'CaixaBank',
}

/** Lista ordenada (BBVA primero) para iterar de forma estable. */
export const BANK_ORDER: readonly BankKey[] = ['bbva', 'santander', 'sabadell', 'caixabank']

function toBankKey(id: string | null | undefined): BankKey | null {
  if (!id) return null
  const norm = id.trim().toLowerCase().replace(/\s+/g, '')
  if (norm === 'bbva') return 'bbva'
  if (norm === 'santander' || norm === 'bancosantander') return 'santander'
  if (norm === 'sabadell' || norm === 'bancosabadell') return 'sabadell'
  if (norm === 'caixabank' || norm === 'caixa') return 'caixabank'
  return null
}

/**
 * Score del cliente activo en un area concreta. Devuelve undefined si el
 * cliente no esta en el snapshot (por ejemplo Bankinter).
 */
export function getClientScore(clientId: string | null | undefined, area: AreaKey): number | undefined {
  const key = toBankKey(clientId)
  if (!key) return undefined
  return SCORES_SNAPSHOT[key][area]
}

export type RankingEntry = {
  name: string
  value: number | undefined
  self: boolean
}

/**
 * Entries listas para CompetitorRankingCard: los 4 bancos del snapshot con
 * el cliente activo marcado como `self`. Si el cliente activo no esta en el
 * snapshot, ninguno se marca pero la lista sigue rellenandose.
 */
export function getRankingEntries(
  clientId: string | null | undefined,
  area: AreaKey,
): RankingEntry[] {
  const selfKey = toBankKey(clientId)
  return BANK_ORDER.map((bank) => ({
    name: BANK_LABELS[bank],
    value: SCORES_SNAPSHOT[bank][area],
    self: bank === selfKey,
  }))
}
