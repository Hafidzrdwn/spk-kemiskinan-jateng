import { BookOpen } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function GlossaryPage() {
  useDocumentTitle('Istilah')

  return (
    <>
      <PageHeader
        title="Istilah"
        description="Daftar istilah dan singkatan yang dipakai di aplikasi."
      />
      <SectionCard>
        <EmptyState icon={BookOpen} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
