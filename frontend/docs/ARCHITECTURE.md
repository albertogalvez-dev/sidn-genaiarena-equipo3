# Architecture

## Contexto del sistema

```
Browser
  └─► Next.js (Cloud Run)
        ├─► iframe embed → Looker Studio (externo, solo URL)
        └─► /api/* → Python backend (Cloud Run)  [fase futura]
```

El frontend no accede directamente a BigQuery ni a Vertex AI. Los datos llegan a través de:
- **URLs embed** de Looker Studio (`NEXT_PUBLIC_EMBED_*`)
- **API routes** de Next.js que actúan como proxy hacia el backend Python (fase futura)

## Estructura de carpetas

```
frontend/
├── src/
│   ├── app/                   # App Router — rutas y layouts
│   │   ├── layout.tsx         # Root layout (siempre Server Component)
│   │   ├── page.tsx           # Home
│   │   ├── dashboard/         # Página con embed del dashboard
│   │   ├── report/            # Página con embed del reporte
│   │   └── api/               # API routes (proxy al backend)
│   ├── components/
│   │   ├── ui/                # Primitivos reutilizables (sin lógica de negocio)
│   │   ├── embed/             # Componentes de iframe embed
│   │   └── layout/            # Header, nav, footer
│   ├── lib/                   # Utilidades puras, sin side-effects de React
│   └── types/                 # Interfaces y tipos TypeScript compartidos
├── public/                    # Activos estáticos
├── PLAN.md                    # Fases de implementación y reglas de git
├── CONTRIBUTING.md            # Proceso de PR y setup
├── ARCHITECTURE.md            # Este archivo
├── SECURITY.md                # Checklist de seguridad
└── PERFORMANCE.md             # Presupuesto de rendimiento
```

## Decisiones de arquitectura (ADRs)

### ADR-001 — Next.js App Router sobre Pages Router

**Estado:** Aceptado  
**Decisión:** Usar App Router (`src/app/`)  
**Motivo:** Server Components por defecto reduce JavaScript enviado al cliente. Layouts anidados compartidos sin re-renders. Alineado con la dirección de Next.js a largo plazo.  
**Consecuencia:** `'use client'` solo en componentes hoja que necesitan interactividad.

---

### ADR-002 — Embeds de Looker Studio sobre visualizaciones propias

**Estado:** Aceptado  
**Decisión:** Primera iteración usa iframes que consumen URLs `NEXT_PUBLIC_EMBED_*`  
**Motivo:** Deadline de 15 días. El backend ya construyó los dashboards en Looker Studio. No duplicar trabajo.  
**Consecuencia:** El frontend no procesa ni transforma datos. CSP debe permitir el dominio de Looker Studio.

---

### ADR-003 — Docker standalone output para Cloud Run

**Estado:** Aceptado  
**Decisión:** `output: 'standalone'` en `next.config.ts`  
**Motivo:** Cloud Run necesita una imagen autocontenida. Standalone elimina la dependencia de `node_modules` en runtime, reduciendo el tamaño de la imagen ~70%.  
**Consecuencia:** El Dockerfile debe copiar los archivos del directorio `.next/standalone/`.

---

### ADR-004 — TypeScript strict sin `any`

**Estado:** Aceptado  
**Decisión:** `strict: true` en `tsconfig.json`, prohibido `any`  
**Motivo:** Proyecto en equipo con múltiples agentes IA interactuando. Los tipos explícitos son la documentación más fiable del contrato de datos.  
**Consecuencia:** Toda respuesta de API externa se valida con Zod antes de usarse en el componente.

---

### ADR-005 — Tailwind CSS como único sistema de estilos

**Estado:** Aceptado con excepción  
**Decisión:** Tailwind utility classes. Sin CSS Modules salvo en `dashboard/page.module.css` (excepción pre-existente que no se migra para no romper el layout del grid de 12 columnas).  
**Motivo:** Alineado con la configuración base de `create-next-app`. Consistencia en el equipo.  
**Consecuencia:** Configuración de tema en `globals.css` con CSS custom properties. Clases de color semánticas para modo oscuro. Todo código nuevo usa Tailwind — no crear más CSS Modules.

---

### ADR-006 — Autenticación simulada en demo

**Estado:** Actualizado  
**Decisión:** Login simulado en `/` con cookie `bior-session` (max-age 24h). Middleware en `src/middleware.ts` protege `/dashboard/*` redirigiendo a `/` si la cookie no existe. Logout borra la cookie.  
**Motivo:** Deadline. No hay backend de autenticación. La cookie es suficiente para proteger la demo de acceso directo por URL.  
**Consecuencia:** La sesión no es criptográficamente segura. Para producción real se reemplaza por Auth.js + Google OAuth. No exponer datos sensibles reales en el frontend de demo.

---

### ADR-007 — Variables de embed como vars de servidor (sin `NEXT_PUBLIC_`)

**Estado:** Actualizado (reemplaza decisión anterior)  
**Decisión:** Las URLs de embed se configuran **sin** prefijo `NEXT_PUBLIC_` y se leen en el Server Component `dashboard/page.tsx` con `export const dynamic = 'force-dynamic'`  
**Motivo:** Las URLs de Looker Studio con el prefijo `NEXT_PUBLIC_` quedan incrustadas en el bundle JS y son visibles en DevTools para cualquier usuario. Al leerlas en el servidor en cada request, la URL nunca llega al cliente — solo el HTML del iframe renderizado.  
**Consecuencia:** Un único `docker build` genera una imagen válida para todos los entornos. Las URLs se inyectan en runtime vía `--env-file` o variables de entorno del contenedor. Cambiar URLs no requiere recompilar la imagen.
