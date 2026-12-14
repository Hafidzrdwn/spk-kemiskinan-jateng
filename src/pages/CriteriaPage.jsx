import { ListChecks } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function CriteriaPage() {
  useDocumentTitle('Kriteria')

  return (
    <>
      <PageHeader title="Kriteria" description="Atur kriteria penilaian beserta jenisnya." />
      <SectionCard>
        <EmptyState icon={ListChecks} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
