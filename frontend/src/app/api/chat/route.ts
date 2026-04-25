import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = (process.env.BIOR_API_BASE_URL ?? '').trim()

/**
 * Formato de respuesta del backend (Sergiu):
 * POST /invoke → { result: string }   ← texto del último mensaje AI
 */
type InvokeResponse = {
  result?: string
}

/**
 * POST /api/chat
 *
 * Proxy BFF entre FloatingChat (browser) y el agente FastAPI (backend).
 * El browser llama a /api/chat (mismo origen — evita bloqueo CSP).
 * Este handler llama a BIOR_API_BASE_URL/invoke desde el servidor.
 *
 * Acepta: { question: string, sessionId?: string }
 * Devuelve: { answer: string }
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!BACKEND_URL) {
    return NextResponse.json({
      answer: 'El agente todavía no está conectado. Configura BIOR_API_BASE_URL en el servidor.',
    })
  }

  let question: string
  let sessionId: string
  try {
    const body = (await req.json()) as { question?: string; sessionId?: string }
    question = (body.question ?? '').trim()
    sessionId = (body.sessionId ?? crypto.randomUUID()).trim()
  } catch {
    return NextResponse.json({ answer: 'Petición inválida.' }, { status: 400 })
  }

  if (!question) {
    return NextResponse.json({ answer: 'La pregunta no puede estar vacía.' }, { status: 400 })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30_000)

  try {
    const res = await fetch(`${BACKEND_URL.replace(/\/$/, '')}/invoke`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: question, thread_id: sessionId }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      return NextResponse.json({
        answer: `El agente respondió con error (${res.status})${detail ? ': ' + detail : ''}. Inténtalo de nuevo.`,
      })
    }

    const data = (await res.json()) as InvokeResponse
    const answer = typeof data?.result === 'string' && data.result.trim()
      ? data.result.trim()
      : 'El agente procesó la pregunta pero no generó respuesta de texto.'
    return NextResponse.json({ answer })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'error desconocido'
    return NextResponse.json({ answer: `No se pudo contactar con el agente (${msg}).` })
  } finally {
    clearTimeout(timeout)
  }
}
