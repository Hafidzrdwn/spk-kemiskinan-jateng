import { SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Halaman tidak ditemukan')

  return (
    <SectionCard>
      <EmptyState
        icon={SearchX}
        title="Halaman tidak ditemukan"
        description="Alamat yang dibuka tidak tersedia."
        action={
          <Button asChild>
            <Link to="/dashboard">Kembali ke Dashboard</Link>
          </Button>
        }
      />
    </SectionCard>
  )
}
