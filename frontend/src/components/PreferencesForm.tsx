'use client'

import { useState } from 'react'
import { Mail, BellRing, Radio, Check } from 'lucide-react'
import blocks from './blocks.module.css'

type FrequencyValue = 'daily' | 'weekly' | 'monthly'

type FrequencyOption = {
  value: FrequencyValue
  label: string
  description: string
}

const FREQUENCIES: FrequencyOption[] = [
  {
    value: 'daily',
    label: 'Diaria',
    description: 'Resumen diario con los cambios relevantes del día.',
  },
  {
    value: 'weekly',
    label: 'Semanal',
    description: 'Digest semanal con el benchmark completo (opción por defecto).',
  },
  {
    value: 'monthly',
    label: 'Mensual',
    description: 'Síntesis mensual enfocada en tendencias, no en ruido diario.',
  },
]

type AlertChannel = {
  id: string
  label: string
  description: string
}

const ALERT_CHANNELS: AlertChannel[] = [
  {
    id: 'bell',
    label: 'Campanita de notificaciones',
    description: 'Aparece un badge en la UI cuando la competencia publica algo relevante.',
  },
  {
    id: 'mail',
    label: 'Alertas por email',
    description: 'Recibes un email inmediato cuando se dispara una alerta crítica.',
  },
  {
    id: 'digest',
    label: 'Incluir alertas en el digest',
    description: 'Las alertas del periodo se anexan al mail programado.',
  },
]

/**
 * Formulario de preferencias del usuario.
 *
 * Es un formulario "local" (estado en cliente) hasta que exista el endpoint
 * PUT /preferences en el backend. Al guardar, persiste en una cookie neutra
 * (`bior-prefs`) para que la UI recuerde la elección y el backend la lea
 * cuando esté disponible. Nada de PII.
 */
export function PreferencesForm() {
  const [frequency, setFrequency] = useState<FrequencyValue>('weekly')
  const [email, setEmail] = useState('')
  const [alertChannels, setAlertChannels] = useState<Record<string, boolean>>({
    bell: true,
    mail: false,
    digest: true,
  })
  const [saved, setSaved] = useState(false)

  const toggleChannel = (id: string) => {
    setAlertChannels((prev) => ({ ...prev, [id]: !prev[id] }))
    setSaved(false)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Persistencia ligera en cookie para que Server Components puedan leerla
    // cuando el backend exponga PUT /preferences. No envía datos sensibles.
    const prefs = {
      frequency,
      email: email || null,
      alerts: alertChannels,
    }
    document.cookie = `bior-prefs=${encodeURIComponent(
      JSON.stringify(prefs),
    )}; path=/; max-age=${60 * 60 * 24 * 90}; samesite=lax`
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
      {/* --- Frecuencia de entrega --- */}
      <fieldset
        style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--surface)',
          padding: '18px 20px',
          boxShadow: 'var(--shadow-xs)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <legend
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.9rem',
            fontWeight: 600,
            color: 'var(--text)',
            padding: '0 6px',
          }}
        >
          <Mail size={15} strokeWidth={1.9} aria-hidden="true" color="var(--brand)" />
          Frecuencia del informe
        </legend>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.82rem', lineHeight: 1.5 }}>
          Elige si quieres recibir la monitorización de la competencia con un ritmo diario, semanal
          o mensual. Puedes cambiarlo en cualquier momento.
        </p>
        <div
          role="radiogroup"
          aria-label="Frecuencia de entrega del informe"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}
        >
          {FREQUENCIES.map((opt) => {
            const active = frequency === opt.value
            return (
              <label
                key={opt.value}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: 10,
                  padding: '12px 14px',
                  border: active
                    ? '1px solid color-mix(in srgb, var(--brand) 45%, var(--border))'
                    : '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: active
                    ? 'color-mix(in srgb, var(--brand) 6%, var(--surface))'
                    : 'var(--surface-2)',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, background 0.15s ease',
                }}
              >
                <input
                  type="radio"
                  name="frequency"
                  value={opt.value}
                  checked={active}
                  onChange={() => {
                    setFrequency(opt.value)
                    setSaved(false)
                  }}
                  style={{ marginTop: 3, accentColor: 'var(--brand)' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--text)', fontWeight: 600 }}>
                    {opt.label}
                  </strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                    {opt.description}
                  </span>
                </div>
                {active ? (
                  <Check size={16} strokeWidth={2.2} color="var(--brand)" aria-hidden="true" />
                ) : null}
              </label>
            )
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label
            htmlFor="bior-email"
            style={{
              fontSize: '0.74rem',
              fontWeight: 600,
              color: 'var(--muted)',
              letterSpacing: '0.02em',
            }}
          >
            Email de entrega (opcional)
          </label>
          <input
            id="bior-email"
            type="email"
            autoComplete="email"
            placeholder="marketing@bbva.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setSaved(false)
            }}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '0.88rem',
            }}
          />
        </div>
      </fieldset>

      {/* --- Alertas --- */}
      <fieldset
        style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--surface)',
          padding: '18px 20px',
          boxShadow: 'var(--shadow-xs)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <legend
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.9rem',
            fontWeight: 600,
            color: 'var(--text)',
            padding: '0 6px',
          }}
        >
          <BellRing size={15} strokeWidth={1.9} aria-hidden="true" color="var(--brand)" />
          Alertas de competencia
        </legend>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.82rem', lineHeight: 1.5 }}>
          Elige cómo quieres enterarte cuando la competencia publique algo relevante (nuevo
          producto, campaña, cambio de precio en landings, reseña masiva…).
        </p>
        <div style={{ display: 'grid', gap: 8 }}>
          {ALERT_CHANNELS.map((ch) => {
            const active = !!alertChannels[ch.id]
            return (
              <label
                key={ch.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: 12,
                  alignItems: 'center',
                  padding: '10px 14px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: active ? 'color-mix(in srgb, var(--brand) 5%, var(--surface))' : 'var(--surface-2)',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease',
                }}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleChannel(ch.id)}
                  style={{ accentColor: 'var(--brand)' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--text)', fontWeight: 600 }}>
                    {ch.label}
                  </strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                    {ch.description}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  style={{
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: active ? 'var(--ok)' : 'var(--muted)',
                    padding: '2px 8px',
                    borderRadius: 999,
                    border: `1px solid ${active ? 'color-mix(in srgb, var(--ok) 40%, transparent)' : 'var(--border)'}`,
                    background: active ? 'color-mix(in srgb, var(--ok) 10%, transparent)' : 'transparent',
                  }}
                >
                  {active ? 'ON' : 'OFF'}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button
          type="submit"
          style={{
            border: '1px solid var(--brand)',
            background: 'var(--brand)',
            color: '#fff',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 18px',
            fontSize: '0.86rem',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          Guardar preferencias
        </button>
        {saved ? (
          <span
            className={blocks.filterChip}
            style={{
              color: 'var(--ok)',
              borderColor: 'color-mix(in srgb, var(--ok) 40%, transparent)',
              background: 'color-mix(in srgb, var(--ok) 8%, var(--surface))',
              fontWeight: 600,
            }}
          >
            <Check size={12} strokeWidth={2.4} aria-hidden="true" /> Preferencias guardadas
            localmente
          </span>
        ) : null}
        <span
          style={{ fontSize: '0.72rem', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Radio size={12} strokeWidth={1.9} aria-hidden="true" />
          Se sincronizarán con el backend cuando exponga <code>PUT /preferences</code>.
        </span>
      </div>
    </form>
  )
}
