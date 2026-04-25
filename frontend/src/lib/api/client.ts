import type { ApiResult } from './types'

/**
 * Cliente HTTP base para el backend analitico de BIOR.
 *
 * Contrato:
 *  - Si `BIOR_API_BASE_URL` no esta configurado, `fetchApi` devuelve
 *    { status: 'empty', reason: 'not_configured' }. La UI debe mostrar estados
 *    honestos (slot reservado, "pendiente", "—"). No fingir datos.
 *  - Si esta configurado, hace fetch con token opcional BIOR_API_TOKEN.
 *  - Todas las respuestas estan tipadas mediante generics.
 *
 * Uso desde Server Components (Next.js App Router):
 *   const res = await fetchApi<KpiListResponse>('/overview/kpis', { scope })
 *   if (res.status !== 'ok') return <EmptyState reason={res} />
 *   return <KpiStrip slots={res.data.items} />
 */

const BASE_URL = (process.env.BIOR_API_BASE_URL ?? '').trim()
const TOKEN = (process.env.BIOR_API_TOKEN ?? '').trim()
const DEFAULT_TIMEOUT_MS = 8000

export type FetchOptions = {
  /** Query params serializados en la URL. */
  query?: Record<string, string | number | boolean | string[] | undefined>
  /** Metodo HTTP (por defecto GET). */
  method?: 'GET' | 'POST'
  /** Body JSON para POST. */
  body?: unknown
  /** Cabeceras adicionales. */
  headers?: Record<string, string>
  /** Timeout en ms. */
  timeoutMs?: number
  /** Revalidacion Next cache (segundos). 0 = no cache. */
  revalidate?: number
}

function buildUrl(path: string, query?: FetchOptions['query']): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  const url = new URL(normalized, BASE_URL || 'http://placeholder.invalid')
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null) continue
      if (Array.isArray(v)) {
        for (const item of v) url.searchParams.append(k, String(item))
      } else {
        url.searchParams.set(k, String(v))
      }
    }
  }
  return url.toString()
}

/**
 * Hace la peticion real. Retorna un ApiResult tipado.
 *
 * Nunca lanza excepciones: los errores de red se convierten a
 * { status: 'error', message }. Asi el arbol de Server Components no cae.
 */
export async function fetchApi<T>(
  path: string,
  options: FetchOptions = {},
): Promise<ApiResult<T>> {
  if (!BASE_URL) {
    return { status: 'empty', reason: 'not_configured' }
  }

  const url = buildUrl(path, options.query)
  const controller = new AbortController()
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  )

  try {
    const res = await fetch(url, {
      method: options.method ?? 'GET',
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
      headers: {
        accept: 'application/json',
        ...(options.body ? { 'content-type': 'application/json' } : {}),
        ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
        ...(options.headers ?? {}),
      },
      next:
        options.revalidate !== undefined
          ? { revalidate: options.revalidate }
          : { revalidate: 30 },
    })

    if (res.status === 204 || res.status === 404) {
      return { status: 'empty', reason: 'no_data' }
    }

    if (!res.ok) {
      return {
        status: 'error',
        message: `API ${res.status} ${res.statusText} on ${path}`,
      }
    }

    const data = (await res.json()) as T
    return { status: 'ok', data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return { status: 'error', message }
  } finally {
    clearTimeout(timeout)
  }
}

/** Util: devuelve el primer valor que llegue de una lista de promesas de API. */
export function unwrap<T>(result: ApiResult<T>, fallback: T): T {
  return result.status === 'ok' ? result.data : fallback
}
