import { CollapsibleSidebar } from '../../components/CollapsibleSidebar'
import { DashboardNav } from '../../components/DashboardNav'
import { FloatingChat } from '../../components/FloatingChat'
import { brandConfig, CLIENT_FALLBACK } from '../../config/brand'
import { availableClients } from '../../config/clients'
import { getActiveClient } from '../../lib/api/session'
import styles from './page.module.css'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const activeClient = await getActiveClient()
  const clientName = activeClient?.name ?? CLIENT_FALLBACK
  const options = availableClients(
    brandConfig.clientIds.length > 0 ? brandConfig.clientIds : undefined,
  )
  const subtitle = brandConfig.reportTitle

  return (
    <div className={styles.page}>
      <CollapsibleSidebar />

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>
              {brandConfig.brandName} · <span>{clientName}</span>
            </h1>
            <p className={styles.titleSub}>{subtitle}</p>
          </div>
          <div className={styles.actions}>
            <DashboardNav activeClient={activeClient} options={options} />
          </div>
        </header>

        {children}
      </main>

      <FloatingChat />
    </div>
  )
}
