# Frontend — Plan de Implementación

## Contexto

Este frontend es parte del monorepo `sidn-genaiarena-equipo3`. Solo trabajamos dentro de `frontend/`. Los datos del backend se consumen a través de URLs embed (Looker Studio, dashboards externos). No tocamos `infra/`, `ingestion/`, ni `tests/`.

## Stack

- Next.js (App Router)
- TypeScript (strict)
- Tailwind CSS
- Docker (multi-stage, standalone output)
- Node 20 Alpine

## Fases de Implementación

### Fase 1 — Scaffold (rama: `chore/frontend-scaffold`)

| Paso | Commit | Qué |
|------|--------|-----|
| 1 | `chore(frontend): scaffold next.js project` | Ejecutar create-next-app con TypeScript, ESLint, App Router, Tailwind, src dir |
| 2 | `chore(frontend): configure standalone output and env example` | next.config.ts con output standalone, crear .env.example |
| 3 | `chore(frontend): add Dockerfile and dockerignore` | Dockerfile multi-stage (deps to build to runner), .dockerignore |
| 4 | ~~`chore(frontend): add CI workflow for frontend`~~ | **POSPUESTO** — scope actual es solo frontend; CI se retoma cuando haya deploy automático a Cloud Run o más de un colaborador en frontend |

### Fase 2 — Layout base (rama: `feat/frontend-base-layout`)

| Paso | Commit | Qué |
|------|--------|-----|
| 1 | `feat(frontend): add root layout with navigation` | Layout principal, header, navegación entre secciones |
| 2 | `feat(frontend): add home page` | Página de entrada con resumen/hero |
| 3 | `style(frontend): configure theme and global styles` | Colores, tipografía, diseño base |

### Fase 3 — Páginas embed (rama: `feat/frontend-embed-pages`)

| Paso | Commit | Qué |
|------|--------|-----|
| 1 | `feat(frontend): add reusable embed component` | Componente iframe configurable por props |
| 2 | `feat(frontend): add dashboard page with embed` | Página que consume NEXT_PUBLIC_EMBED_DASHBOARD_URL |
| 3 | `feat(frontend): add report page with embed` | Página que consume NEXT_PUBLIC_EMBED_REPORT_URL |

### Fase 4 — Pulido (rama: `feat/frontend-polish`)

| Paso | Commit | Qué |
|------|--------|-----|
| 1 | `feat(frontend): add loading and error states` | Skeletons, fallbacks para embeds no configurados |
| 2 | `feat(frontend): add responsive layout` | Mobile-first adaptación |
| 3 | `chore(frontend): add health check endpoint` | API route /api/health para Cloud Run |

### Fase 5 — Dashboard v2 dark + chatbot flotante (rama: `feat/frontend-dashboard-v2`)

| Paso | Commit | Qué |
|------|--------|-----|
| 1 | `feat(frontend): scaffold dashboard v2 dark layout` | Estructura principal en modo oscuro con sidebar y bloques grandes |
| 2 | `feat(frontend): add looker embed card system` | Sistema de tarjetas/slots preparadas para URLs embed de Looker por bloque |
| 3 | `feat(frontend): add floating global chatbot shell` | Botón flotante + panel desplegable global, sin integración final aún |
| 4 | `feat(frontend): add ai insight and score placeholders` | Bloques de insights IA y velocímetro listos para conectar backend |
| 5 | `feat(frontend): add light and dark theme support` | Soporte completo modo claro/oscuro con toggle global y tokens de color |
| 6 | `chore(frontend): document embed env matrix` | Matriz de variables `NEXT_PUBLIC_EMBED_*` para conectar URLs reales |

### Estado actual de esta rama

- Rama activa: `feat/frontend-dashboard-v2`
- En esta iteración solo se realizará:
  - Creación de rama
  - Actualización del plan
- No se implementarán cambios de UI/código adicionales hasta confirmación explícita.

## Reglas de Git

### Commits — Conventional Commits

Formato: tipo(frontend): descripcion

| Tipo | Cuándo |
|------|--------|
| feat | Nueva funcionalidad visible |
| fix | Corrección de bug |
| chore | Config, dependencias, Docker, CI |
| docs | Solo documentación |
| style | Formato, linting, sin cambio de lógica |
| refactor | Reorganización sin cambiar comportamiento |
| test | Tests |

Reglas:
- Scope siempre es frontend
- Descripción en minúsculas, sin punto final
- Imperativo: "add" no "added" ni "adds"
- Un cambio lógico por commit

### Ramas

Formato: tipo/descripcion-corta en kebab-case.

Ejemplos:
  chore/frontend-scaffold
  feat/frontend-base-layout
  feat/frontend-embed-pages
  fix/frontend-iframe-sandbox

### Flujo

1. git checkout main y git pull origin main
2. git checkout -b chore/frontend-scaffold
3. Commits atómicos siguiendo la tabla de la fase
4. git push -u origin chore/frontend-scaffold
5. Crear PR, squash merge a main
6. Siguiente rama desde main actualizado

### Antes de cada commit

- git status — verificar que solo hay archivos de frontend/
- Nunca commitear .env, .env.local, node_modules/, .next/
- Ejecutar npm run lint y npm run build antes de push

## Reglas para Claude (Copilot Agent)

### Alcance

- Solo crear/modificar archivos dentro de frontend/
- Excepción única: .github/workflows/frontend.yml para CI

### Código

- TypeScript strict, nunca usar any
- Componentes como funciones, no clases
- Nombres de archivos: kebab-case para rutas, PascalCase para componentes
- Imports con alias @/ (configurado por create-next-app)
- No agregar dependencias sin explicar por qué
- No agregar comentarios obvios ni docstrings genéricos
- Agregar JSDoc en todas las funciones y componentes exportados: descripción breve, `@param` por cada argumento con tipo y propósito, `@returns` si el retorno no es `void`
- Los comentarios inline solo se usan para lógica no obvia; explicar el *por qué*, no el *qué*
- Comentarios e JSDoc en inglés
- El frontend debe soportar modo claro y modo oscuro en todas las vistas nuevas (Dashboard v2 y chatbot flotante)

### Git

- Seguir Conventional Commits exactamente como está definido arriba
- Un commit por paso de la tabla — no agrupar pasos
- No hacer push automático ni operaciones destructivas de git
- No modificar archivos fuera de frontend/ sin pedir confirmación

### Docker

- Imagen multi-stage: deps, builder, runner
- Base: node:20-alpine
- Usuario no-root en runtime
- output standalone siempre activo en next.config.ts

### Variables de entorno

- URLs embed van con prefijo NEXT_PUBLIC_ (son públicas por diseño)
- Secretos de servidor nunca llevan NEXT_PUBLIC_
- Toda variable configurable va en .env.example con valor placeholder
- No hardcodear URLs ni valores de configuración en el código

## Variables de Entorno

  NEXT_PUBLIC_EMBED_DASHBOARD_URL=https://example.com/embed/dashboard
  NEXT_PUBLIC_EMBED_REPORT_URL=https://example.com/embed/report
  NEXT_PUBLIC_APP_NAME=GenAI Arena
  PORT=3000

## Comandos de Desarrollo

  npm install       — instalar dependencias
  npm run dev       — desarrollo local
  npm run lint      — lint
  npm run build     — build producción
  docker build -t genaiarena-frontend .
  docker run --rm -p 3000:3000 --env-file .env.local genaiarena-frontend
