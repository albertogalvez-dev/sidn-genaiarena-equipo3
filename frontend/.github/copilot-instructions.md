# Copilot Instructions — Frontend

Este es el frontend del proyecto `sidn-genaiarena-equipo3`. Es una aplicación Next.js 16 (App Router) desplegada en Google Cloud Run.

## Archivos de referencia obligatoria

Antes de generar código, leer:
- [PLAN.md](../PLAN.md) — fases de implementación, reglas de git, comandos, reglas del agente
- [AGENTS.md](../AGENTS.md) — advertencia sobre APIs de Next.js que pueden diferir del training
- [ARCHITECTURE.md](../ARCHITECTURE.md) — ADRs y estructura de carpetas
- [SECURITY.md](../SECURITY.md) — clasificación de env vars, CSP, iframe sandbox
- [PERFORMANCE.md](../PERFORMANCE.md) — presupuesto de Core Web Vitals y bundle

## Alcance

- Modificar **solo archivos dentro de `frontend/`**
- Excepción única permitida: `.github/workflows/frontend.yml`
- Nunca tocar `infra/`, `ingestion/`, `tests/` ni archivos en la raíz del monorepo

## Stack y versiones

- Next.js 16 (App Router, `src/app/`)
- TypeScript strict — `"strict": true` en `tsconfig.json`
- Tailwind CSS para estilos
- Node 20 Alpine en Docker

## Patrones que seguir

**Server vs Client Components:**
```
// Por defecto: Server Component (sin directive)
export default function Page() { ... }

// Solo cuando se necesita: useState, useEffect, onClick, etc.
'use client'
export default function Counter() { ... }
```

**Variables de entorno:**
```ts
// URL de embed → visible en cliente → NEXT_PUBLIC_
const dashboardUrl = process.env.NEXT_PUBLIC_EMBED_DASHBOARD_URL

// Secreto de servidor → nunca NEXT_PUBLIC_
const apiKey = process.env.INTERNAL_API_KEY
```

**Nomenclatura de archivos:**
- Rutas (`src/app/`): `kebab-case` → `dashboard/page.tsx`
- Componentes (`src/components/`): `PascalCase` → `EmbedFrame.tsx`
- Utilidades (`src/lib/`): `kebab-case` → `embed-utils.ts`

**Imports:** usar alias `@/` configurado por `create-next-app`:
```ts
import { EmbedFrame } from '@/components/embed/EmbedFrame'
import type { EmbedConfig } from '@/types'
```

## Patrones que evitar

- `any` en TypeScript — usar tipos explícitos o `unknown` + type guard
- `dangerouslySetInnerHTML` — requiere revisión de seguridad explícita
- `<img>` directo — usar `next/image`
- URLs hardcodeadas — siempre via variables de entorno
- `'use client'` en layouts o páginas completas
- Dependencias nuevas sin justificar en el commit message

## Iframes de embed

El patrón estándar para todos los embeds:

```tsx
'use client'

interface EmbedFrameProps {
  src: string
  title: string
  height?: number
}

export function EmbedFrame({ src, title, height = 600 }: EmbedFrameProps) {
  return (
    <iframe
      src={src}
      title={title}
      width="100%"
      height={height}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="no-referrer"
      className="border-0 rounded-lg"
    />
  )
}
```

## Git

Seguir `PLAN.md` exactamente. Copilot no hace push ni operaciones destructivas de git.
