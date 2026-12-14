import { Calculator } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function TopsisPage() {
  useDocumentTitle('Perhitungan TOPSIS')

  return (
    <>
      <PageHeader
        title="Perhitungan TOPSIS"
        description="Langkah TOPSIS dari matriks keputusan sampai nilai preferensi."
      />
      <StageGate stage="topsis">
        <SectionCard>
          <EmptyState icon={Calculator} title="Halaman ini sedang disiapkan." />
        </SectionCard>
      </StageGate>
    </>
  )
}
