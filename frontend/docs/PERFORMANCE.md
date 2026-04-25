# Performance

## Presupuesto de Core Web Vitals

| Métrica | Objetivo | Crítico |
|---|---|---|
| LCP (Largest Contentful Paint) | < 2.5 s | > 4.0 s |
| INP (Interaction to Next Paint) | < 200 ms | > 500 ms |
| CLS (Cumulative Layout Shift) | < 0.1 | > 0.25 |
| TTFB (Time to First Byte) | < 800 ms | > 1.8 s |

## Objetivos de Lighthouse

| Categoría | Mínimo aceptable |
|---|---|
| Performance | 90 |
| Accessibility | 95 |
| Best Practices | 90 |
| SEO | 80 |

Ejecutar con: `npx lighthouse http://localhost:3000 --view`

## Límites de bundle

| Bundle | Límite |
|---|---|
| First Load JS (por ruta) | < 150 kB |
| Total JS inicial | < 300 kB |
| Imagen sin optimizar | No permitido — usar `next/image` |

Revisar con `npm run build` — Next.js imprime el tamaño por ruta.

## Iframes y embeds

Los iframes de Looker Studio no están bajo nuestro control de rendimiento. Para que no degraden el LCP de la página:

- Usar `loading="lazy"` en iframes que no están en el viewport inicial
- Mostrar un skeleton visible hasta que el iframe dispare el evento `load`
- Definir dimensiones explícitas (`width`, `height`) para evitar CLS

```tsx
<iframe
  src={embedUrl}
  loading="lazy"
  width="100%"
  height="600"
  onLoad={() => setLoaded(true)}
/>
```

## Server Components y carga diferida

- Los layouts y páginas son Server Components por defecto — no agregar `'use client'` a menos que sea necesario
- Componentes pesados que requieren interactividad: importar con `next/dynamic` y `{ ssr: false }` solo si el bundle de cliente lo justifica
- No bloquear el render inicial con llamadas de datos lentas — usar `loading.tsx` para suspense boundaries

## Cloud Run — Cold Start

- Si el TTFB supera 1.5 s consistentemente, configurar `min-instances: 1` en el servicio de Cloud Run
- El target de cold start a frio es < 3 s, en caliente < 800 ms
- El Dockerfile usa `node:20-alpine` para imagen mínima (reduce tiempo de pull)

## Checklist de rendimiento

- [ ] `npm run build` sin rutas que excedan 150 kB de JS
- [ ] Lighthouse Performance ≥ 90 en producción
- [ ] Iframes con dimensiones explícitas y `loading="lazy"` si no son above-the-fold
- [ ] Sin imágenes con tag `<img>` directo — usar `next/image`
- [ ] Sin llamadas fetch bloqueantes en el render inicial sin Suspense boundary
