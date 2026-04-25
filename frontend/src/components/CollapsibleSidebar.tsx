'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  Home,
  LayoutDashboard,
  Globe,
  Users,
  Megaphone,
  Newspaper,
  History,
  Settings,
  ChevronLeft,
} from 'lucide-react'
import styles from '../app/dashboard/page.module.css'

/**
 * Menu lateral del dashboard.
 *
 * 4 categorias de contenido (Web & SEO, Redes Sociales, Paid Media, Medios
 * Externos & ORM) + 4 de navegacion (Portada, Overview, Historial, Opciones).
 * Orden segun funnel de marketing: owned -> earned -> paid -> external/ORM.
 * Cada categoria apunta a una pagina con 1 iframe de Looker + insights.
 */
const menuItems = [
  { label: 'Portada',              Icon: Home,            href: '/dashboard' },
  { label: 'Overview',             Icon: LayoutDashboard, href: '/dashboard/overview' },
  { label: 'Web & SEO',             Icon: Globe,           href: '/dashboard/web-seo' },
  { label: 'Redes Sociales',        Icon: Users,           href: '/dashboard/redes-sociales' },
  { label: 'Paid Media',            Icon: Megaphone,       href: '/dashboard/ad-paid' },
  { label: 'Medios Externos & ORM', Icon: Newspaper,       href: '/dashboard/medios-externos' },
  { label: 'Historial',            Icon: History,         href: '/dashboard/historial' },
  { label: 'Opciones',             Icon: Settings,        href: '/dashboard/opciones' },
]

export function CollapsibleSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <aside className={styles.sidebar} data-collapsed={collapsed ? 'true' : 'false'}>
      <div className={styles.brandRow}>
        {!collapsed && (
          <Image
            src="/logo-bior.png"
            alt="BIOR Strateg-IA"
            width={180}
            height={108}
            style={{ objectFit: 'contain', maxWidth: '100%', height: 'auto' }}
            priority
          />
        )}
        {collapsed && (
          <Image
            src="/logo-bior.png"
            alt="BIOR Strateg-IA"
            width={44}
            height={26}
            style={{ objectFit: 'contain' }}
            priority
          />
        )}
        <button
          type="button"
          className={styles.collapseBtn}
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          <ChevronLeft
            size={16}
            style={{
              transform: collapsed ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.25s ease',
            }}
          />
        </button>
      </div>

      <nav className={styles.nav}>
        {menuItems.map(({ label, Icon, href }) => {
          const isActive =
            href === '/dashboard' ? pathname === href : pathname?.startsWith(href) ?? false
          return (
            <Link
              key={label}
              href={href}
              data-active={isActive ? 'true' : 'false'}
              title={collapsed ? label : undefined}
            >
              <span className={styles.navItem}>
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span className={styles.navLabel}>{label}</span>}
              </span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
