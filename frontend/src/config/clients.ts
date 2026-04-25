/**
 * Registry de clientes monitorizables.
 *
 * Esta lista alimenta el ClientSwitcher del topbar. En el MVP solo BBVA e
 * Iberdrola son clientes monitorizados de verdad (con datos y hero propio).
 * El resto (Orange, Inditex, Mapfre) aparecen en el selector como placeholder
 * para demostrar el roadmap multi-sector pero todavía no son seleccionables.
 *
 * Cada sector incluye una única empresa líder para que la lista no se repita.
 *
 * Cuando exista backend multi-tenant, este registry se reemplaza por un
 * fetch a `/api/v1/clients` sin tocar la UI.
 */

export type ClientDefinition = {
  /** Slug estable usado en URLs y en el backend. */
  id: string
  /** Nombre visible (BBVA, Iberdrola...). */
  name: string
  /** Sector al que pertenece. */
  sector: string
  /** Ruta al logo dentro de /public. */
  logoSrc: string
  /** Color corporativo (para el chip del switcher). */
  brandColor: string
  /** Rol en el benchmark: 'monitored' = cliente analizado, 'competitor' = comparativa. */
  role: 'monitored' | 'competitor'
  /**
   * Si el cliente es seleccionable en el switcher y tiene datos propios
   * renderizables. Cuando es false, aparece en el dropdown como "Próximamente"
   * y no se puede activar.
   */
  enabled: boolean
  /** Descriptor corto para el subtítulo de la portada. */
  tagline: string
  /** Competidores a comparar en el benchmark. */
  competitors: string[]
  /** Imagen hero del sector (servida desde /public). */
  heroImage: string
}

export const CLIENT_REGISTRY: Record<string, ClientDefinition> = {
  bbva: {
    id: 'bbva',
    name: 'BBVA',
    sector: 'Banca',
    logoSrc: '/clients/bbva.svg',
    brandColor: '#004481',
    role: 'monitored',
    enabled: true,
    tagline: 'Banca comercial y digital',
    competitors: ['Santander', 'Sabadell', 'CaixaBank'],
    heroImage: '/BBVA.png',
  },
  iberdrola: {
    id: 'iberdrola',
    name: 'Iberdrola',
    sector: 'Energía',
    logoSrc: '/clients/iberdrola.svg',
    brandColor: '#8FC73E',
    role: 'monitored',
    enabled: true,
    tagline: 'Energía y renovables',
    competitors: ['Endesa', 'Naturgy', 'Repsol'],
    heroImage: '/molinos-iberdrola.jpg',
  },
  orange: {
    id: 'orange',
    name: 'Orange',
    sector: 'Telecomunicaciones',
    logoSrc: '/clients/orange.svg',
    brandColor: '#FF7900',
    role: 'monitored',
    enabled: false,
    tagline: 'Operador de telecomunicaciones',
    competitors: ['Movistar', 'Vodafone', 'MásMóvil'],
    heroImage: '/jessiegarciasmith-madrid-1999645.jpg',
  },
  inditex: {
    id: 'inditex',
    name: 'Inditex',
    sector: 'Moda y retail',
    logoSrc: '/clients/inditex.svg',
    brandColor: '#111111',
    role: 'monitored',
    enabled: false,
    tagline: 'Distribución textil global',
    competitors: ['H&M', 'Mango', 'Primark'],
    heroImage: '/jessiegarciasmith-madrid-1999645.jpg',
  },
  mapfre: {
    id: 'mapfre',
    name: 'Mapfre',
    sector: 'Seguros',
    logoSrc: '/clients/mapfre.svg',
    brandColor: '#E4002B',
    role: 'monitored',
    enabled: false,
    tagline: 'Aseguradora multirramo',
    competitors: ['Mutua Madrileña', 'AXA', 'Allianz'],
    heroImage: '/jessiegarciasmith-madrid-1999645.jpg',
  },
  // Competidores referenciados por BBVA en benchmarks (no aparecen en el switcher).
  santander: {
    id: 'santander',
    name: 'Santander',
    sector: 'Banca',
    logoSrc: '/clients/santander.svg',
    brandColor: '#EC0000',
    role: 'competitor',
    enabled: false,
    tagline: '',
    competitors: [],
    heroImage: '',
  },
  caixabank: {
    id: 'caixabank',
    name: 'CaixaBank',
    sector: 'Banca',
    logoSrc: '/clients/caixabank.svg',
    brandColor: '#007EAE',
    role: 'competitor',
    enabled: false,
    tagline: '',
    competitors: [],
    heroImage: '',
  },
  sabadell: {
    id: 'sabadell',
    name: 'Banco Sabadell',
    sector: 'Banca',
    logoSrc: '/clients/sabadell.svg',
    brandColor: '#00A7E1',
    role: 'competitor',
    enabled: false,
    tagline: '',
    competitors: [],
    heroImage: '',
  },
}

/** Cliente por defecto cuando no hay cookie. */
export const DEFAULT_CLIENT_ID = 'bbva'

/** Resuelve un cliente por nombre (insensible a mayusculas/acentos). */
export function resolveClient(nameOrId: string | undefined | null): ClientDefinition | null {
  if (!nameOrId) return null
  const slug = nameOrId
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
  return CLIENT_REGISTRY[slug] ?? null
}

/** Lista de clientes disponibles para el switcher (por defecto, todos los monitored). */
export function availableClients(ids?: string[]): ClientDefinition[] {
  if (ids && ids.length > 0) {
    return ids
      .map((id) => CLIENT_REGISTRY[id.trim().toLowerCase()])
      .filter((c): c is ClientDefinition => Boolean(c))
  }
  return Object.values(CLIENT_REGISTRY).filter((c) => c.role === 'monitored')
}

/** Devuelve el cliente por defecto (fallback cuando la cookie no es válida). */
export function getDefaultClient(): ClientDefinition {
  return CLIENT_REGISTRY[DEFAULT_CLIENT_ID]
}
