import { Trophy } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function RankingPage() {
  useDocumentTitle('Hasil Ranking')

  return (
    <>
      <PageHeader
        title="Hasil Ranking"
        description="Urutan prioritas alternatif berdasarkan nilai preferensi V."
      />
      <StageGate stage="topsis">
        <SectionCard>
          <EmptyState icon={Trophy} title="Halaman ini sedang disiapkan." />
        </SectionCard>
      </StageGate>
    </>
  )
}
