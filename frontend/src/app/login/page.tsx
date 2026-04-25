'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ThemeToggle } from '../../components/ThemeToggle'

type Tab = 'login' | 'register'

/**
 * Pantalla de login / registro.
 *
 * Vive en `/login` porque la landing de entrada (`/`) es la intro animada
 * ("BIOR STRATEGY" + CTA "Comenzar") y dirige aqui. El formulario sigue
 * siendo el de BIOR (pestanas Iniciar sesion / Registrarse, Google/GitHub).
 */
export default function LoginPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('login')
  const [accepted, setAccepted] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    document.cookie = 'bior-session=preview; path=/; max-age=86400; SameSite=Lax'
    router.push('/dashboard')
  }

  const handleSocial = () => {
    document.cookie = 'bior-session=preview; path=/; max-age=86400; SameSite=Lax'
    router.push('/dashboard')
  }

  return (
    <div className="intro-root">
      {/* Orbes animados de fondo (reutilizamos los de la landing) */}
      <span className="intro-orb intro-orb--1" aria-hidden="true" />
      <span className="intro-orb intro-orb--2" aria-hidden="true" />
      <span className="intro-orb intro-orb--3" aria-hidden="true" />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div
        className="intro-card relative z-10 w-full max-w-md rounded-3xl p-10 flex flex-col gap-5"
      >
        <header className="text-center flex flex-col items-center gap-3 pb-2">
          <Image
            src="/logo-bior.png"
            alt="BIOR — Benchmarking Inteligente con IA"
            width={300}
            height={180}
            priority
            style={{ objectFit: 'contain', maxWidth: '100%', height: 'auto' }}
          />
        </header>

        <div
          className="grid grid-cols-2 gap-1 rounded-xl p-1"
          style={{ background: 'var(--surface-2)' }}
        >
          {(['login', 'register'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="rounded-lg py-2.5 text-sm font-semibold transition-colors cursor-pointer border-0"
              style={{
                background: tab === t ? 'var(--surface)' : 'transparent',
                color: tab === t ? 'var(--text)' : 'var(--muted)',
              }}
            >
              {t === 'login' ? 'Iniciar sesión' : 'Registrarse'}
            </button>
          ))}
        </div>

        {tab === 'login' ? (
          <form className="flex flex-col gap-3.5" onSubmit={handleLogin}>
            <label className="flex flex-col gap-1.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Email
              <input
                type="email"
                placeholder="tu@empresa.com"
                required
                className="rounded-xl px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-(--brand)"
                style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Contraseña
              <input
                type="password"
                placeholder="••••••••"
                required
                className="rounded-xl px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-(--brand)"
                style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
              />
            </label>
            <button
              type="submit"
              className="rounded-xl py-3 text-white font-bold text-base cursor-pointer border-0 mt-1 transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(120deg, var(--brand), var(--brand-2))' }}
            >
              Entrar
            </button>
          </form>
        ) : (
          <form className="flex flex-col gap-3.5" onSubmit={(e) => e.preventDefault()}>
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs"
              style={{ background: 'color-mix(in srgb, var(--warn) 12%, var(--surface-2))', border: '1px solid color-mix(in srgb, var(--warn) 30%, var(--border))', color: 'var(--text)' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: 'var(--warn)', flexShrink: 0 }}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              El registro requiere invitación. Contacta con el equipo SIDN.
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Nombre
              <input
                type="text"
                placeholder="Tu nombre"
                disabled
                className="rounded-xl px-3 py-2.5 text-sm opacity-50 cursor-not-allowed"
                style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Email
              <input
                type="email"
                placeholder="tu@empresa.com"
                disabled
                className="rounded-xl px-3 py-2.5 text-sm opacity-50 cursor-not-allowed"
                style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Contraseña
              <input
                type="password"
                placeholder="••••••••"
                disabled
                className="rounded-xl px-3 py-2.5 text-sm opacity-50 cursor-not-allowed"
                style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
              />
            </label>
            <label className="flex items-start gap-2.5 text-xs" style={{ color: 'var(--muted)' }}>
              <input
                type="checkbox"
                className="mt-0.5"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <span>
                Acepto los{' '}
                <a href="#" className="underline" style={{ color: 'var(--brand)' }}>
                  términos y condiciones
                </a>{' '}
                y la{' '}
                <a href="#" className="underline" style={{ color: 'var(--brand)' }}>
                  política de privacidad
                </a>
              </span>
            </label>
            <button
              type="submit"
              disabled={!accepted}
              className="rounded-xl py-3 text-white font-bold text-base border-0 mt-1 transition-opacity"
              style={{
                background: 'linear-gradient(120deg, var(--brand), var(--brand-2))',
                opacity: accepted ? 1 : 0.5,
                cursor: accepted ? 'pointer' : 'not-allowed',
              }}
            >
              Solicitar acceso
            </button>
          </form>
        )}

        <div className="flex items-center gap-2.5 text-xs" style={{ color: 'var(--muted)' }}>
          <span className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          o continúa con
          <span className="flex-1 h-px" style={{ background: 'var(--border)' }} />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={tab === 'login' ? handleSocial : undefined}
            disabled={tab === 'register'}
            className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', cursor: tab === 'login' ? 'pointer' : 'not-allowed' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google
          </button>
          <button
            type="button"
            onClick={tab === 'login' ? handleSocial : undefined}
            disabled={tab === 'register'}
            className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', cursor: tab === 'login' ? 'pointer' : 'not-allowed' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.929.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
            </svg>
            GitHub
          </button>
        </div>
      </div>
    </div>
  )
}
