import { Bell } from 'lucide-react'
import { AlertList } from '../../../components/AlertList'
import { MOCK_ALERTS } from '../../../data/mockAlerts'
import blocks from '../../../components/blocks.module.css'

export const dynamic = 'force-dynamic'

/**
 * Pagina Centro de alertas - mockup.
 *
 * Muestra solo el feed de alertas (sin chips de cobertura/corte ni segunda
 * card de Looker). Los datos son mockup hasta que el backend exponga
 * POST /alerts con el feed real.
 */

export default function AlertasPage() {
  return (
    <section style={{ display: 'grid', gap: '20px' }}>
      <header className={blocks.sectionHeader}>
        <div className={blocks.sectionHeaderTop}>
          <div className={blocks.sectionHeaderIcon} aria-hidden="true">
            <Bell size={20} strokeWidth={1.7} />
          </div>
          <h2 className={blocks.sectionHeaderTitle}>Centro de alertas</h2>
        </div>
      </header>

      <AlertList title="Feed de alertas" alerts={MOCK_ALERTS} max={30} />
    </section>
  )
}
