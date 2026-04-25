/**
 * Generador de filas para la pagina de Historial.
 *
 * Hoy no hay endpoint /history en el backend: el /insights y /alerts devuelven
 * lo del periodo vigente y no hay archivo por semana. Por eso este helper
 * produce un listado mockup:
 *
 *  - Todas las filas llevan contadores de insights y alertas calculados de
 *    forma determinista segun el id de la semana (pseudo-random semilla
 *    estable), para que no cambien entre renders y tengan sentido visual.
 *  - La PRIMERA fila (semana en curso) sigue aceptando contadores reales si
 *    los pasa la pagina (del /insights y /alerts); si no, usa el mock.
 *  - Cuando Sergiu exponga GET /history?client=<id>, se sustituye este
 *    generador por esa llamada; la UI no cambia.
 */

export type HistoryWeekStatus = 'current' | 'archived'

export type HistoryWeek = {
  /** Identificador estable (ISO del lunes). */
  id: string
  /** Fecha ISO del lunes de la semana (YYYY-MM-DD). */
  weekStart: string
  /** Fecha ISO del domingo de la semana (YYYY-MM-DD). */
  weekEnd: string
  /** Label humana en espanol ("Semana del 13 al 19 de abril de 2026"). */
  label: string
  /** Estado de la fila. */
  status: HistoryWeekStatus
  /** Numero de insights de esa semana. undefined => sin datos. */
  insightCount?: number
  /** Numero de alertas de esa semana. undefined => sin datos. */
  alertCount?: number
  /** URL del informe Looker de esa semana si existe. */
  lookerUrl?: string
}

const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Devuelve el lunes (00:00) de la semana que contiene `date`. Usa la regla
 * europea (lunes como inicio de semana).
 */
function getMondayOf(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay() // 0 = domingo, 1 = lunes, ...
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * Formatea un rango de 7 dias en espanol. Maneja los tres casos:
 *   - Mismo mes:       "Semana del 13 al 19 de abril de 2026"
 *   - Distinto mes:    "Semana del 30 de marzo al 5 de abril de 2026"
 *   - Distinto ano:    "Semana del 29 de diciembre de 2025 al 4 de enero de 2026"
 */
export function formatWeekRangeEs(start: Date, end: Date): string {
  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()
  const sameYear = start.getFullYear() === end.getFullYear()

  if (sameMonth) {
    return `Semana del ${start.getDate()} al ${end.getDate()} de ${
      MONTHS_ES[end.getMonth()]
    } de ${end.getFullYear()}`
  }
  if (sameYear) {
    return `Semana del ${start.getDate()} de ${MONTHS_ES[start.getMonth()]} al ${
      end.getDate()
    } de ${MONTHS_ES[end.getMonth()]} de ${end.getFullYear()}`
  }
  return `Semana del ${start.getDate()} de ${MONTHS_ES[start.getMonth()]} de ${
    start.getFullYear()
  } al ${end.getDate()} de ${MONTHS_ES[end.getMonth()]} de ${end.getFullYear()}`
}

export type BuildHistoryInput = {
  /** Cuantas semanas generar (incluida la actual). Default 8. */
  weeks?: number
  /** Fecha de referencia (default: hoy). Util para tests. */
  now?: Date
  /** Etiqueta humana que el usuario ya definio para la semana actual. */
  currentLabel?: string
  /** Insights contados para la semana actual (viene del /insights). */
  currentInsightCount?: number
  /** Alertas contadas para la semana actual (viene del /alerts). */
  currentAlertCount?: number
  /** URL del informe Looker global (se usa solo en la fila actual). */
  currentLookerUrl?: string
}

/**
 * Hash determinista de una cadena a un entero positivo. Mismo input siempre
 * devuelve el mismo output, así los contadores mockup no bailan entre renders.
 */
function hashId(id: string): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = (h * 16777619) >>> 0
  }
  return h
}

/**
 * Contadores mockup por semana.
 *
 * Rangos elegidos para que sean creíbles en banca (entre 6 y 13 insights por
 * semana, entre 2 y 7 alertas) y la fila actual y la anterior tengan valores
 * fijos coherentes con el contenido real que ya está en la app.
 */
function mockCountsFor(weekId: string): { insights: number; alerts: number } {
  // Semanas ancla del mockup con valores consistentes con lo que se ve en
  // otras páginas (MOCK_ALERTS tiene 5, el informe demo lleva ~9 insights).
  const anchors: Record<string, { insights: number; alerts: number }> = {
    '2026-04-20': { insights: 11, alerts: 5 },
    '2026-04-13': { insights: 9, alerts: 4 },
  }
  if (anchors[weekId]) return anchors[weekId]

  const h = hashId(weekId)
  return {
    insights: 6 + (h % 8), // 6..13
    alerts: 2 + ((h >>> 8) % 6), // 2..7
  }
}

export function buildHistoryWeeks({
  weeks = 8,
  now = new Date(),
  currentLabel,
  currentInsightCount,
  currentAlertCount,
  currentLookerUrl,
}: BuildHistoryInput = {}): HistoryWeek[] {
  const currentMonday = getMondayOf(now)
  const result: HistoryWeek[] = []

  for (let i = 0; i < weeks; i++) {
    const start = new Date(currentMonday)
    start.setDate(currentMonday.getDate() - i * 7)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)

    const isCurrent = i === 0
    const generatedLabel = formatWeekRangeEs(start, end)
    const id = toIsoDate(start)
    const mock = mockCountsFor(id)

    result.push({
      id,
      weekStart: id,
      weekEnd: toIsoDate(end),
      label: isCurrent && currentLabel ? currentLabel : generatedLabel,
      status: isCurrent ? 'current' : 'archived',
      // Si la página pasa un contador real (del backend) usamos ése; si no,
      // cae al mock determinista para que la tabla no quede vacía.
      insightCount: isCurrent
        ? (currentInsightCount ?? mock.insights)
        : mock.insights,
      alertCount: isCurrent
        ? (currentAlertCount ?? mock.alerts)
        : mock.alerts,
      lookerUrl: isCurrent ? currentLookerUrl : undefined,
    })
  }

  return result
}
