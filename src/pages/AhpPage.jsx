import { Scale } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AhpPage() {
  useDocumentTitle('Perhitungan AHP')

  return (
    <>
      <PageHeader
        title="Perhitungan AHP"
        description="Bandingkan kriteria secara berpasangan untuk mendapatkan bobot dan menguji konsistensinya."
      />
      <StageGate stage="matrix">
        <SectionCard>
          <EmptyState icon={Scale} title="Halaman ini sedang disiapkan." />
        </SectionCard>
      </StageGate>
    </>
  )
}
