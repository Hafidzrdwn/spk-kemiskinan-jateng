import { ListChecks } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function CriteriaPage() {
  useDocumentTitle('Kriteria')

  return (
    <>
      <PageHeader title="Kriteria" description="Atur kriteria penilaian beserta jenisnya." />
      <StageGate stage="session">
        <SectionCard>
          <EmptyState icon={ListChecks} title="Halaman ini sedang disiapkan." />
        </SectionCard>
      </StageGate>
    </>
  )
}
