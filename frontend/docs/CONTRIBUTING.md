# Contributing

> Para convenciones de git, ramas y commits ver [PLAN.md](./PLAN.md).

## Setup local

```bash
cd frontend
npm install
cp .env.example .env.local   # completar con valores reales
npm run dev                  # http://localhost:3000
```

## Checklist antes de un PR

- [ ] `npm run lint` sin errores
- [ ] `npm run build` exitoso localmente
- [ ] Todos los archivos nuevos están dentro de `frontend/`
- [ ] Sin `.env` ni `.env.local` en el commit
- [ ] Sin `console.log` en código de producción
- [ ] Sin `any` en TypeScript

## Pull Request

1. Crear rama desde `main` actualizado (ver [PLAN.md](./PLAN.md) para el formato)
2. Un PR por feature o fix — PRs enfocados
3. Descripción del PR con: **Qué**, **Por qué**, **Cómo testear**
4. Mínimo una revisión antes de mergear
5. Squash-merge a `main` — sin merge commits

## Revisión de código

El revisor verifica:
- Tipos explícitos: sin `any`, sin type assertions injustificados
- Sin URLs ni secretos hardcodeados en el código
- Componentes en la capa correcta (`src/components/` vs `src/app/`)
- `'use client'` solo en hojas interactivas, no en layouts ni páginas
  - Variables de embed de servidor sin prefijo (`EMBED_*`), secretos de servidor sin prefijo; solo llevan `NEXT_PUBLIC_` flags de feature y nombre de app
## Reportar un problema

Abrir issue con:
- **Comportamiento esperado**
- **Comportamiento actual**
- **Pasos para reproducir**
- **Entorno**: versión de Node, OS, navegador
