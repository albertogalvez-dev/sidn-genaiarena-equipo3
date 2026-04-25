'use client'

import { useEffect, useState } from 'react'

type ThemeName = 'light' | 'dark'

/**
 * Renders a global theme toggle and persists the selected mode.
 * @returns Theme toggle button component.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Hidratamos desde localStorage al montar. setState dentro de useEffect es
    // correcto aquí: localStorage sólo está disponible en cliente y no podemos
    // leerlo durante el render inicial de SSR.
    const saved = window.localStorage.getItem('bior-theme')
    if (saved === 'light' || saved === 'dark') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme(saved)
    } else {
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      document.documentElement.setAttribute('data-theme', theme)
    }
  }, [theme, mounted])

  const toggleTheme = () => {
    const nextTheme: ThemeName = theme === 'dark' ? 'light' : 'dark'
    window.localStorage.setItem('bior-theme', nextTheme)
    setTheme(nextTheme)
  }

  const isDark = !mounted || theme === 'dark'

  return (
    <button
      type="button"
      onClick={mounted ? toggleTheme : undefined}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className="w-9 h-9 flex items-center justify-center rounded-full cursor-pointer transition-all"
      style={{
        border: '1px solid var(--border)',
        background: isDark ? '#1e2a3a' : '#fffbeb',
        color: isDark ? '#fbbf24' : '#f59e0b',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: 0,
        width: '36px',
        height: '36px',
        flexShrink: 0,
      }}
    >
      {isDark ? (
        /* Sol: modo claro disponible */
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="2" x2="12" y2="5" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
            <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
            <line x1="2" y1="12" x2="5" y2="12" />
            <line x1="19" y1="12" x2="22" y2="12" />
            <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
            <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
          </g>
        </svg>
      ) : (
        /* Luna: modo oscuro disponible */
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  )
}
