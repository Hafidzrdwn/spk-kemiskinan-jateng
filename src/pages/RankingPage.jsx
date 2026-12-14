import { useMemo, useState } from 'react'
import { InspectCell } from '@/components/calc/InspectCell'
import { TermHeader } from '@/components/calc/TermHeader'
import { RankBarChart } from '@/components/charts/RankBarChart'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { SectionCard } from '@/components/common/SectionCard'
import { InspectProvider } from '@/components/calc/InspectProvider'
import { StageGate } from '@/components/gate/StageGate'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useWorkflow } from '@/hooks/useWorkflow'
import { fmt, fmtRaw } from '@/lib/format'

const TOP_COUNT = 5
const BOTTOM_COUNT = 3
const LABEL_MAX = 28
const NUMBER_CELL = 'num text-right'

function rowTone(rank, total) {
  if (rank <= TOP_COUNT) return 'bg-brand-100/60 hover:bg-brand-100/60'
  if (rank > total - BOTTOM_COUNT) return 'bg-danger-bg/60 hover:bg-danger-bg/60'
  return 'hover:bg-brand-50/60'
}

function chartPoint({ alternative, value }) {
  const fullLabel = `${alternative.code} · ${alternative.name}`
  const label = fullLabel.length > LABEL_MAX ? `${fullLabel.slice(0, LABEL_MAX - 1)}…` : fullLabel
  return { label, fullLabel, value }
}

function matchesQuery(alternative, query) {
  const keyword = query.trim().toLowerCase()
  if (!keyword) return true
  return [alternative.code, alternative.name].some((text) => text.toLowerCase().includes(keyword))
}

function Legend() {
  return (
    <div className="flex items-center gap-4 text-caption text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-3 rounded-[4px] bg-brand-100" />5 teratas
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-3 rounded-[4px] bg-danger-bg" />3 terbawah
      </span>
    </div>
  )
}

function RankingTable({ rows, total, topsis }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[112px]">
              <TermHeader term="Peringkat" />
            </TableHead>
            <TableHead className="w-[112px]">Kode</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead className="text-right">
              <TermHeader term="D+" />
            </TableHead>
            <TableHead className="text-right">
              <TermHeader term="D−" />
            </TableHead>
            <TableHead className="text-right">
              <TermHeader term="V" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                Tidak ada alternatif yang cocok.
              </TableCell>
            </TableRow>
          )}
          {rows.map(({ index, alternative, rank }) => (
            <TableRow
              key={alternative.id}
              data-testid={`rank-row-${rank}`}
              className={rowTone(rank, total)}
            >
              <TableCell className="font-semibold text-ink">{fmtRaw(rank)}</TableCell>
              <TableCell className="font-semibold text-ink">{alternative.code}</TableCell>
              <TableCell className="text-body">{alternative.name}</TableCell>
              <TableCell className={NUMBER_CELL}>{fmt(topsis.dPlus[index])}</TableCell>
              <TableCell className={NUMBER_CELL}>{fmt(topsis.dMinus[index])}</TableCell>
              <TableCell className={`${NUMBER_CELL} font-semibold text-ink`}>
                <InspectCell kind="topsis.v" params={{ i: index }} label={`V ${alternative.name}`}>
                  {fmt(topsis.preference[index])}
                </InspectCell>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function RankingContent() {
  const { bundle, ahp, topsis, decisionMatrix } = useWorkflow()
  const [query, setQuery] = useState('')
  const { criteria, alternatives } = bundle
  const results = useMemo(
    () => ({ ahp, topsis, criteria, alternatives, x: decisionMatrix }),
    [ahp, topsis, criteria, alternatives, decisionMatrix],
  )

  const ranked = topsis.order.map((index) => ({
    index,
    alternative: alternatives[index],
    rank: topsis.ranks[index],
    value: topsis.preference[index],
  }))
  const visible = ranked.filter((row) => matchesQuery(row.alternative, query))
  const topChart = ranked.slice(0, 10).map(chartPoint)
  const bottomChart = ranked.slice(-5).map(chartPoint)

  return (
    <InspectProvider results={results}>
      <div className="grid gap-5">
        <SectionCard title="Peringkat alternatif" action={<Legend />}>
          <div className="mb-4">
            <SearchInput value={query} onChange={setQuery} placeholder="Cari kode atau nama" />
          </div>
          <RankingTable rows={visible} total={ranked.length} topsis={topsis} />
        </SectionCard>
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="10 teratas">
            <RankBarChart data={topChart} tone="top" />
          </SectionCard>
          <SectionCard title="5 terbawah" className="self-start">
            <RankBarChart data={bottomChart} tone="bottom" />
          </SectionCard>
        </div>
      </div>
    </InspectProvider>
  )
}

export function RankingPage() {
  useDocumentTitle('Hasil Ranking')

  return (
    <>
      <PageHeader
        title="Hasil Ranking"
        description="Urutan prioritas alternatif berdasarkan nilai preferensi V."
      />
      <StageGate stage="topsis">
        <RankingContent />
      </StageGate>
    </>
  )
}
