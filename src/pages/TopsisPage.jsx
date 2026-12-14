import { Calculator } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function TopsisPage() {
  useDocumentTitle('Perhitungan TOPSIS')

  return (
    <>
      <PageHeader
        title="Perhitungan TOPSIS"
        description="Langkah TOPSIS dari matriks keputusan sampai nilai preferensi."
      />
      <SectionCard>
        <EmptyState icon={Calculator} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
