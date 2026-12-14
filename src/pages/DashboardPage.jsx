import { LayoutDashboard } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function DashboardPage() {
  useDocumentTitle('Dashboard')

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Ringkasan alur perhitungan dan hasil pada session aktif."
      />
      <SectionCard>
        <EmptyState icon={LayoutDashboard} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
