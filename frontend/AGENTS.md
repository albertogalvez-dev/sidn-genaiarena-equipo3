<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project rules — read before every task

- Architecture and folder structure: [ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- Security constraints: [SECURITY.md](./docs/SECURITY.md)
- Performance guidelines: [PERFORMANCE.md](./docs/PERFORMANCE.md)
- Contributing and PR checklist: [CONTRIBUTING.md](./docs/CONTRIBUTING.md)
- Branch and commit conventions: [PLAN.md](./docs/PLAN.md)

## Current file structure (actual state)

```
src/
├── app/
│   ├── layout.tsx              # Root layout (Server Component)
│   ├── page.tsx                # Login/landing — 'use client', cookie-based auth
│   ├── globals.css             # Tailwind + CSS custom properties theming
│   ├── not-found.tsx           # Custom 404
│   ├── api/health/route.ts     # Cloud Run health check
│   └── dashboard/
│       ├── page.tsx            # Main dashboard — Server Component, force-dynamic
│       ├── page.module.css     # CSS Module exception (pre-existing, do not add more)
│       ├── loading.tsx         # Suspense fallback
│       └── error.tsx           # Error boundary — 'use client'
├── components/
│   ├── DashboardNav.tsx        # Navbar: avatar, logout, ThemeToggle — 'use client'
│   ├── EmbedCard.tsx           # iframe card for Looker embeds — Server Component
│   ├── FloatingChat.tsx        # Floating chatbot shell — 'use client'
│   ├── Greeting.tsx            # Dynamic greeting by hour — 'use client'
│   └── ThemeToggle.tsx         # Dark/light toggle, persists localStorage — 'use client'
└── proxy.ts                # Protects /dashboard/* — redirects to / if no bior-session cookie
```

## Key invariants

- `dashboard/page.tsx` has `export const dynamic = 'force-dynamic'` — do not remove
- Embed vars are `EMBED_*` (no `NEXT_PUBLIC_` prefix) — read server-side only
- Cookie `bior-session` controls access to dashboard (simulated auth, see ADR-006)
- No new CSS Modules — Tailwind only for all new components (see ADR-005)
- `'use client'` only on leaf interactive components, never on page.tsx or layout.tsx
