import { Layers } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function SessionsPage() {
  useDocumentTitle('Manajemen Session')

  return (
    <>
      <PageHeader
        title="Manajemen Session"
        description="Kelola ruang kerja dan pilih session yang aktif di browser ini."
      />
      <SectionCard>
        <EmptyState icon={Layers} title="Halaman ini sedang disiapkan." />
      </SectionCard>
    </>
  )
}
