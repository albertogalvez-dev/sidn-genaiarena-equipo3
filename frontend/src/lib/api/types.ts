/**
 * Tipos del dominio BIOR.
 *
 * Estos tipos describen el contrato que la UI espera del backend analitico.
 * No incluyen detalles de almacenamiento; son el formato renderizable.
 *
 * Cualquier cambio aqui es breaking para la UI: mantener sincronizado con el
 * OpenAPI / gRPC del backend cuando exista.
 */

export type DeltaTone = 'up' | 'down' | 'flat'

/** KPI individual listo para renderizar en KpiStrip o en una tarjeta. */
export type Kpi = {
  id: string
  label: string
  value: string | number | null
  unit?: string
  /** Variacion vs periodo anterior, por ejemplo '+3,2%'. */
  delta?: string | null
  deltaTone?: DeltaTone
  /** Texto breve sobre el calculo, visible como tooltip. */
  hint?: string
}

/** Valor de un slot de visualizacion (Looker, Superset, imagen o custom). */
export type SlotValue =
  | { kind: 'looker'; url: string }
  | { kind: 'image'; url: string; alt?: string }
  | { kind: 'custom'; payload: unknown }
  | { kind: 'empty'; reason?: string }

/** Respuesta para un area completa (SEO, ORM, Social, Paid, Web, Medios). */
export type AreaPayload = {
  area: AreaId
  kpis: Kpi[]
  /** Valor por cada slot declarado en la pagina (seo.visibilidad, etc). */
  slots: Record<string, SlotValue>
  insights?: Insight[]
  /** Fecha de corte con la que se calcularon los datos (ISO 8601). */
  computedAt?: string
}

export type AreaId = 'overview' | 'seo' | 'orm' | 'social' | 'paid' | 'web' | 'media'

export type Insight = {
  id: string
  text: string
  area?: string
  /** Severidad visual ('info' por defecto). */
  severity?: 'info' | 'positive' | 'warning' | 'critical'
  /** Fecha de aparicion (ISO 8601). */
  createdAt?: string
}

export type AlertSeverity = 'info' | 'warn' | 'critical'

export type Alert = {
  id: string
  title: string
  detail?: string
  severity: AlertSeverity
  source?: string
  createdAt?: string
  /** URL hacia el detalle si procede. */
  link?: string
}

export type Recommendation = {
  id: string
  title: string
  /** Justificacion o contexto de la recomendacion. */
  rationale?: string
  /** Accion concreta sugerida. */
  suggestedAction?: string
  area?: string
  impact?: 'low' | 'medium' | 'high'
  urgency?: 'low' | 'medium' | 'high'
}

/** Periodo temporal sobre el que se calcula el informe. */
export type Period = 'last_week' | 'last_month' | 'last_quarter'

/** Comparativa vs otro periodo. */
export type Comparison = 'previous_period' | 'year_over_year'

/** Frecuencia de entrega / refresh. */
export type Frequency = 'daily' | 'weekly' | 'monthly'

export type FilterScope = {
  clientId: string
  competitors: string[]
  period: Period
  comparison: Comparison
  frequency: Frequency
}

/**
 * Mensaje del chat enviado al agente (LangGraph supervisor).
 *
 * El endpoint real es `POST /invoke`, tal y como lo expone el backend del
 * equipo. El payload usa los nombres que ellos han cableado: `input` para
 * la pregunta y `thread_id` (snake_case) para el hilo.
 *
 * `thread_id` es opcional: si no se manda, el backend usa un hilo por
 * defecto. Si queremos mantener conversaciones separadas, el frontend
 * genera el id y lo reenvia en peticiones siguientes.
 */
export type InvokeRequest = {
  /** Pregunta del usuario (texto plano). */
  input: string
  /** Identificador de hilo de LangGraph. Opcional. */
  thread_id?: string
}

/**
 * Respuesta de `/invoke` segun lo que devuelve el backend hoy:
 * `{"result": "<texto del ultimo mensaje AI>"}`.
 *
 * Si mas adelante exponen la cadena completa de mensajes (tool calls,
 * pasos intermedios, etc.), ampliamos este tipo a un union.
 */
export type InvokeResponse = {
  result: string
}

/** Resultado generico tolerante a fallos (preferido frente a excepciones en SSR). */
export type ApiResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'empty'; reason: 'not_configured' | 'no_data' }
  | { status: 'error'; message: string }
