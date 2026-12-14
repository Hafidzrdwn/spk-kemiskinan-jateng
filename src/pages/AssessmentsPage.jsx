import { Table2 } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AssessmentsPage() {
  useDocumentTitle('Matriks Penilaian')

  return (
    <>
      <PageHeader
        title="Matriks Penilaian"
        description="Isi nilai setiap alternatif pada tiap kriteria."
      />
      <StageGate stage="matrix">
        <SectionCard>
          <EmptyState icon={Table2} title="Halaman ini sedang disiapkan." />
        </SectionCard>
      </StageGate>
    </>
  )
}
