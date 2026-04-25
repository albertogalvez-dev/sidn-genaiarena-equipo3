/**
 * Feed de alertas mockup, compartido entre el dropdown de la campanita
 * (DashboardNav) y la página /dashboard/alertas.
 *
 * Cuando el backend exponga POST /alerts con el feed real, este archivo
 * desaparece y ambos consumidores se enganchan al endpoint.
 */

import type { AlertItem } from '../components/AlertList'

export const MOCK_ALERTS: AlertItem[] = [
  {
    id: 'alert-1',
    title: 'Santander alcanza el top 3 orgánico en "hipoteca fija 2026"',
    detail:
      'Sube 5 posiciones en la SERP principal y desplaza a BBVA del top 3 en la keyword más buscada del trimestre en banca hipotecaria.',
    severity: 'critical',
    createdAt: '2026-04-22T08:45:00Z',
  },
  {
    id: 'alert-2',
    title: 'CaixaBank actualiza landing de cuentas jóvenes',
    detail:
      'Rediseño completo del flujo de alta con nuevo claim sobre comisiones. Puede afectar al CTR del segmento 18-25.',
    severity: 'warn',
    createdAt: '2026-04-21T16:12:00Z',
  },
  {
    id: 'alert-3',
    title: 'Sabadell gana visibilidad orgánica en "préstamo preconcedido"',
    detail:
      'Sube 4 posiciones en la SERP principal para esa keyword; desplaza a BBVA del top 3.',
    severity: 'warn',
    createdAt: '2026-04-21T10:30:00Z',
  },
  {
    id: 'alert-4',
    title: 'Menciones positivas en prensa sobre BBVA Research',
    detail:
      'El informe trimestral ha sido citado en Cinco Días y Expansión, con sentimiento positivo.',
    severity: 'info',
    createdAt: '2026-04-20T09:00:00Z',
  },
  {
    id: 'alert-5',
    title: 'CaixaBank lanza asistente conversacional con IA generativa',
    detail:
      'Nuevo copiloto basado en IA generativa disponible en su app para consultas de productos. Cambio relevante en la experiencia digital del segmento retail.',
    severity: 'info',
    createdAt: '2026-04-20T07:15:00Z',
  },
]
