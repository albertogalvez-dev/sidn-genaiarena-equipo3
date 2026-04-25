# Security

## Clasificación de variables de entorno

| Prefijo | Visible en browser | Usar para |
|---|---|---|
| `NEXT_PUBLIC_` | Sí | Nombre de app, flags de feature no sensibles |
| *(sin prefijo)* | No | URLs de embed de Looker (`EMBED_*`), secretos de servidor, API keys |

**Regla:** Las URLs de embed se leen en Server Components con `dynamic = 'force-dynamic'` y nunca llegan al cliente. Solo llevan `NEXT_PUBLIC_` las variables que pueden ser vistas por el usuario final sin consecuencias (ej. nombre de la app).

## Seguridad en iframes (embeds)

Todo iframe que renderice contenido externo debe incluir el atributo `sandbox`:

```tsx
<iframe
  src={embedUrl}
  sandbox="allow-scripts allow-same-origin"
  referrerPolicy="no-referrer"
/>
```

- `allow-scripts` es necesario para que Looker Studio funcione
- `allow-same-origin` es necesario para que Looker pueda cargar sus propios recursos
- No agregar `allow-forms`, `allow-popups`, ni `allow-top-navigation` salvo justificación explícita

## Content Security Policy (CSP)

Configurar en `next.config.ts` como header HTTP:

```ts
{
  key: 'Content-Security-Policy',
  value: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",           // Next.js inline scripts
    "style-src 'self' 'unsafe-inline'",            // Tailwind inline styles
    "frame-src https://lookerstudio.google.com",   // Embeds de Looker Studio
    "img-src 'self' data:",
    "connect-src 'self'",
  ].join('; '),
}
```

Ajustar `frame-src` si se agrega otro dominio de embed. Nunca usar `frame-src *`.

## Headers de seguridad estándar

Agregar en `next.config.ts` junto con CSP:

```ts
{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }
{ key: 'X-Content-Type-Options', value: 'nosniff' }
{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }
{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
```

## Prevención de XSS

- Nunca usar `dangerouslySetInnerHTML` — si es necesario, requerir revisión explícita
- No interpolar input de usuario en `src`, `href`, ni atributos de estilo sin sanitizar
- Las URLs de embed vienen exclusivamente de variables de entorno — nunca de parámetros de query del usuario

## Auditoría de dependencias

```bash
npm audit                    # revisar vulnerabilidades
npm audit fix                # aplicar fixes automáticos seguros
npm audit fix --force        # solo si se entienden los breaking changes
```

Ejecutar `npm audit` antes de cada PR que agregue o actualice dependencias. Vulnerabilidades de severidad `high` o `critical` bloquean el merge.

## Checklist de revisión de seguridad

- [ ] Sin secretos en código fuente ni en variables `NEXT_PUBLIC_`
- [ ] Iframes con atributo `sandbox` definido
- [ ] CSP configurado en `next.config.ts`
- [ ] `npm audit` sin vulnerabilidades críticas o altas
- [ ] Sin `dangerouslySetInnerHTML` sin revisión
- [ ] `.env` y `.env.local` en `.gitignore`
