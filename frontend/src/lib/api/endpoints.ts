import { fetchApi } from './client'
import type {
  Alert,
  FilterScope,
  Insight,
  InvokeRequest,
  InvokeResponse,
  Recommendation,
} from './types'

/**
 * Endpoints del backend analitico de BIOR.
 *
 * CONTRATO
 * --------
 * Todos los endpoints anal\u00edticos son POST y reciben el `FilterScope` en el
 * body JSON (cliente, competidores, periodo, comparativa, frecuencia). El
 * scope es un objeto estructurado; serializarlo a query string lo complica
 * (competidores como array repetido, nombres largos, etc.), as\u00ed que va como
 * body.
 *
 *   POST /insights/overview         insights ejecutivos del Overview.
 *   POST /insights/web-seo          insights del \u00e1rea Web & SEO.
 *   POST /insights/redes-sociales   insights del \u00e1rea Redes Sociales.
 *   POST /insights/paid-media       insights del \u00e1rea Paid Media.
 *   POST /insights/medios-orm       insights del \u00e1rea Medios Externos & ORM.
 *   POST /alerts                    feed de alertas (campanita + pagina Alertas).
 *   POST /recommendations           recomendaciones finales del agente.
 *   POST /invoke                    chat con el agente LangGraph (alimenta FloatingChat).
 *
 * Nota: los scores 0-10 por banco/\u00e1rea NO son un endpoint. Viven como
 * mockup en `src/data/competitorScores.ts` (snapshot del Excel de Adri).
 *
 * Hosts:
 *   - Server-side (Server Components + route handlers): `BIOR_API_BASE_URL`.
 *   - El chat (FloatingChat, browser) llama a `/api/chat` (mismo origen) y la
 *     ruta BFF server-only reenv\u00eda a `BIOR_API_BASE_URL/invoke`. As\u00ed no se
 *     expone la URL del agente al browser ni hay CORS.
 *
 * Auth: cabecera `Authorization: Bearer <BIOR_API_TOKEN>` si est\u00e1 configurado.
 *
 * Formato de respuesta: todas las listas llegan bajo la clave `items`
 * (`{ items: T[] }`) para dejar hueco a `meta`/`nextCursor` en iteraciones
 * posteriores sin romper la UI.
 */

type ListResponse<T> = { items: T[] }

function postInsights(path: string, scope: FilterScope) {
  return fetchApi<ListResponse<Insight>>(path, {
    method: 'POST',
    body: scope,
  })
}

export function getOverviewInsights(scope: FilterScope) {
  return postInsights('/insights/overview', scope)
}

export function getWebSeoInsights(scope: FilterScope) {
  return postInsights('/insights/web-seo', scope)
}

export function getSocialInsights(scope: FilterScope) {
  return postInsights('/insights/redes-sociales', scope)
}

export function getPaidInsights(scope: FilterScope) {
  return postInsights('/insights/paid-media', scope)
}

export function getMediaOrmInsights(scope: FilterScope) {
  return postInsights('/insights/medios-orm', scope)
}

export function getAlerts(scope: FilterScope) {
  return fetchApi<ListResponse<Alert>>('/alerts', {
    method: 'POST',
    body: scope,
  })
}

export function getRecommendations(scope: FilterScope) {
  return fetchApi<ListResponse<Recommendation>>('/recommendations', {
    method: 'POST',
    body: scope,
  })
}

/**
 * Chat con el agente LangGraph. Usado por FloatingChat.
 *
 * El endpoint real del backend del equipo es `POST /invoke` con payload
 * `{input, thread_id?}` y respuesta `{result: "<texto>"}` (el backend ya
 * se queda solo con el `.content` del ultimo mensaje del supervisor, asi
 * que nosotros no tenemos que iterar el array de mensajes).
 *
 * El `FilterScope` (cliente, periodo...) todavia no se transmite: el
 * backend lo pedira como campo extra cuando lo cablee.
 */
export function invokeAgent(payload: InvokeRequest) {
  return fetchApi<InvokeResponse>('/invoke', {
    method: 'POST',
    body: payload,
  })
}

/**
 * Devuelve el texto de respuesta del agente, o null si el backend contesta
 * con un payload vacio o malformado. Centralizado aqui para que cualquier
 * cambio futuro en el shape del `/invoke` se absorba en un solo sitio.
 */
export function extractAnswer(response: InvokeResponse): string | null {
  const text = response?.result
  if (typeof text !== 'string') return null
  const trimmed = text.trim()
  return trimmed.length > 0 ? trimmed : null
}
