import { SearchX } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { SectionCard } from '@/components/common/SectionCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { GLOSSARY } from '@/lib/glossary'
import { TermItem } from '@/pages/glossary/TermItem'

const GROUPS = [
  { key: 'Umum', title: 'Umum' },
  { key: 'Indikator', title: 'Indikator dan sumber data' },
  { key: 'AHP', title: 'AHP' },
  { key: 'TOPSIS', title: 'TOPSIS' },
]

function matchesQuery(entry, keyword) {
  if (!keyword) return true
  return [entry.term, entry.name, entry.long].some((text) => text.toLowerCase().includes(keyword))
}

function groupEntries(query) {
  const keyword = query.trim().toLowerCase()
  const entries = GLOSSARY.filter((entry) => matchesQuery(entry, keyword))
  return GROUPS.map((group) => ({
    ...group,
    entries: entries.filter((entry) => entry.group === group.key),
  })).filter((group) => group.entries.length > 0)
}

export function GlossaryPage() {
  useDocumentTitle('Istilah')
  const [query, setQuery] = useState('')
  const groups = groupEntries(query)

  return (
    <>
      <PageHeader
        title="Istilah"
        description="Daftar istilah dan singkatan yang dipakai di aplikasi."
      />
      <div className="flex flex-col gap-4">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari istilah, nama, atau arti"
        />
        {groups.length === 0 && (
          <SectionCard>
            <EmptyState
              icon={SearchX}
              title="Istilah tidak ditemukan"
              description="Coba kata kunci lain."
            />
          </SectionCard>
        )}
        {groups.map((group) => (
          <SectionCard key={group.key} title={group.title}>
            <div className="grid gap-3 md:grid-cols-2">
              {group.entries.map((entry) => (
                <TermItem key={entry.term} entry={entry} />
              ))}
            </div>
          </SectionCard>
        ))}
      </div>
    </>
  )
}
