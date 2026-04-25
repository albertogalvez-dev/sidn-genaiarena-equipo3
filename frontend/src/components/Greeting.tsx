'use client'

import { useEffect, useState } from 'react'

/**
 * Saludo dinamico en funcion de la hora LOCAL del usuario.
 *
 * Rangos:
 *   06:00 - 13:59 → Buenos dias
 *   14:00 - 20:59 → Buenas tardes
 *   21:00 - 05:59 → Buenas noches
 *
 * Render:
 *   - SSR: usa el `initial` que le pase la pagina (calculado en Europa/Madrid
 *     para evitar hydration mismatch).
 *   - Cliente: al montar recalcula con la hora local del navegador y refresca
 *     cada minuto, asi si el usuario deja la pestana abierta y cruza el corte
 *     (p.ej. las 14:00) el saludo cambia solo sin necesidad de recargar.
 */

function computeGreeting(): string {
  const hour = new Date().getHours()
  if (hour >= 6 && hour < 14) return 'Buenos días'
  if (hour >= 14 && hour < 21) return 'Buenas tardes'
  return 'Buenas noches'
}

export type GreetingProps = {
  /** Valor inicial server-rendered. Evita flash entre SSR e hidratacion. */
  initial?: string
}

export function Greeting({ initial }: GreetingProps = {}) {
  const [text, setText] = useState<string>(initial ?? 'Hola')

  useEffect(() => {
    // Al montar, recalculamos el saludo en cliente (la hora de Madrid en SSR
    // puede no coincidir con la del navegador si el reloj está defasado).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(computeGreeting())
    const id = setInterval(() => setText(computeGreeting()), 60_000)
    return () => clearInterval(id)
  }, [])

  return <>{text}</>
}
