'use client'

import { useEffect, useRef, useState } from 'react'
import { brandConfig } from '../config/brand'
import { MarkdownMessage } from './MarkdownMessage'

type ChatEntry = {
  id: string
  role: 'assistant' | 'user'
  content: string
}

const initialThread: ChatEntry[] = [
  {
    id: 'assistant-1',
    role: 'assistant',
    content: 'Hola, soy BIOR con Gemini.',
  },
]

function GeminiLogo({ size = 22, white = false }: { size?: number; white?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      {!white && (
        <defs>
          <linearGradient id="gem-grad" x1="1" y1="1" x2="23" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="50%" stopColor="#9C27B0" />
            <stop offset="100%" stopColor="#EA4335" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M12,1 Q12,12 1,12 Q12,12 12,23 Q12,12 23,12 Q12,12 12,1 Z"
        fill={white ? 'rgba(255,255,255,0.95)' : 'url(#gem-grad)'}
      />
    </svg>
  )
}

/**
 * Chat flotante del asistente BIOR.
 *
 * El browser llama a `/api/chat` (mismo origen). Esa ruta BFF (server-only)
 * reenvía a BIOR_API_BASE_URL/invoke con `{input, thread_id}` y devuelve
 * `{answer}`. Así evitamos CORS y no exponemos la URL del agente al cliente.
 *
 * Se monta siempre que `brandConfig.featureChat` sea true
 * (NEXT_PUBLIC_FEATURE_CHAT=true horneado en el build).
 */
export function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [draft, setDraft] = useState('')
  const [thread, setThread] = useState<ChatEntry[]>(initialThread)
  const [pending, setPending] = useState(false)
  const sessionIdRef = useRef<string>('')
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const openFrameRef = useRef<number | null>(null)
  const threadRef = useRef<HTMLDivElement | null>(null)

  // Inicializamos el sessionId en el cliente para evitar hydration mismatch
  // (crypto.randomUUID() en SSR produciría un valor distinto al del cliente).
  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = crypto.randomUUID()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
      if (openFrameRef.current !== null) window.cancelAnimationFrame(openFrameRef.current)
    }
  }, [])

  // Auto-scroll al fondo cuando llega un mensaje nuevo o cambia el estado de
  // typing. Usamos scrollTop en vez de scrollIntoView para no "saltar" el
  // layout si el chat se abre en medio de una página larga.
  useEffect(() => {
    const el = threadRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [thread, pending, isOpen])

  if (!brandConfig.featureChat) {
    return null
  }

  const openChat = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setIsMounted(true)
    openFrameRef.current = window.requestAnimationFrame(() => {
      setIsOpen(true)
    })
  }

  const closeChat = () => {
    setIsOpen(false)
    closeTimerRef.current = setTimeout(() => {
      setIsMounted(false)
      closeTimerRef.current = null
    }, 300)
  }

  const sendMessage = async () => {
    const nextMessage = draft.trim()
    if (!nextMessage || pending) return

    setThread((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', content: nextMessage },
    ])
    setDraft('')
    setPending(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: nextMessage, sessionId: sessionIdRef.current }),
      })
      const data = (await res.json()) as { answer?: string }
      setThread((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.answer ?? 'El agente no devolvió contenido.',
        },
      ])
    } catch {
      setThread((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: 'No se pudo contactar con el agente. Inténtalo de nuevo.',
        },
      ])
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="chat-floating">
      {isMounted && (
        <section
          className="chat-panel"
          aria-label="Chat BIOR by Gemini"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.97)',
            transformOrigin: 'bottom right',
            transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0, 1), transform 0.3s cubic-bezier(0.4, 0, 0, 1)',
            pointerEvents: isOpen ? 'auto' : 'none',
          }}
        >
          <header className="chat-panel__header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GeminiLogo size={20} />
              <strong>BIOR by Gemini</strong>
            </span>
            <button type="button" onClick={closeChat} aria-label="Cerrar chat">
              ✕ Cerrar
            </button>
          </header>

          <div className="chat-panel__thread" ref={threadRef}>
            {thread.map((entry) => (
              <div key={entry.id} className={`chat-bubble chat-bubble--${entry.role}`}>
                {entry.role === 'assistant' ? (
                  <MarkdownMessage text={entry.content} />
                ) : (
                  entry.content
                )}
              </div>
            ))}
            {pending && (
              <div
                className="chat-bubble chat-bubble--assistant chat-bubble--typing"
                aria-live="polite"
              >
                <span className="chat-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </div>
            )}
          </div>

          <div className="chat-panel__composer">
            <input
              value={draft}
              placeholder="Escribe tu pregunta..."
              disabled={pending}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  sendMessage()
                }
              }}
            />
            <button type="button" onClick={sendMessage} disabled={pending} aria-label="Enviar mensaje">
              ➤
            </button>
          </div>
        </section>
      )}

      {!isMounted && (
        <button
          type="button"
          className="chat-fab"
          onClick={openChat}
          aria-label="Abrir chat BIOR by Gemini"
        >
          <GeminiLogo size={22} />
          <span className="chat-fab-text">
            <span className="chat-fab-title">{brandConfig.brandName}</span>
            <span className="chat-fab-sub">by Gemini</span>
          </span>
        </button>
      )}
    </div>
  )
}
