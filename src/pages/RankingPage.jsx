import { Trophy } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function RankingPage() {
  useDocumentTitle('Hasil Ranking')

  return (
    <>
      <PageHeader
        title="Hasil Ranking"
        description="Urutan prioritas alternatif berdasarkan nilai preferensi V."
      />
      <SectionCard>
        <EmptyState icon={Trophy} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
