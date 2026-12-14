import { Building2 } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AlternativesPage() {
  useDocumentTitle('Alternatif')

  return (
    <>
      <PageHeader title="Alternatif" description="Atur daftar alternatif yang akan diperingkat." />
      <SectionCard>
        <EmptyState icon={Building2} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
