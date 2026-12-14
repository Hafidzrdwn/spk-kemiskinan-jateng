import { Calculator } from 'lucide-react'
import { useState } from 'react'
import { Latex } from '@/components/calc/Latex'
import { LoadingButton } from '@/components/common/LoadingButton'
import { SectionCard } from '@/components/common/SectionCard'
import { StatusPill } from '@/components/common/StatusPill'
import { StepHeader } from '@/components/common/StepHeader'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { SAATY_VALUES, inverseLabel } from '@/lib/calc/ahp'
import { findIndicatorTerm } from '@/lib/glossary'
import { JudgementPanel } from '@/pages/ahp/JudgementPanel'

const STICKY_CELL = 'sticky left-0 z-10 border-r bg-card'

function pairKey(row, col) {
  return `${row.id}:${col.id}`
}

function criterionText(criterion) {
  return `${criterion.code} (${findIndicatorTerm(criterion.name) ?? criterion.name})`
}

function upperPairs(criteria) {
  return criteria.flatMap((row, i) =>
    criteria.slice(i + 1).map((col) => ({ row, col, key: pairKey(row, col) })),
  )
}

function SaatySelect({ row, col, value, onChange }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        size="sm"
        aria-label={`${row.code} dibanding ${col.code}`}
        className="w-[84px]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SAATY_VALUES.map((label) => (
          <SelectItem key={label} value={label}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function PairCell({ row, col, rowIndex, colIndex, labelOf, onChange }) {
  if (rowIndex === colIndex) return <span className="num text-muted-foreground">1</span>
  if (rowIndex > colIndex) {
    return <span className="num text-muted-foreground">{inverseLabel(labelOf(col, row))}</span>
  }
  return (
    <SaatySelect
      row={row}
      col={col}
      value={labelOf(row, col)}
      onChange={(label) => onChange(pairKey(row, col), label)}
    />
  )
}

function PairwiseTable({ criteria, labelOf, onChange }) {
  return (
    <div className="self-start overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={`${STICKY_CELL} bg-table-head`}>Kriteria</TableHead>
            {criteria.map((criterion) => (
              <TableHead key={criterion.id} className="text-center font-semibold text-ink">
                {criterion.code}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {criteria.map((row, rowIndex) => (
            <TableRow key={row.id} className="group">
              <TableCell className={`${STICKY_CELL} group-hover:bg-brand-50`}>
                <span className="font-semibold text-ink">{row.code}</span>
              </TableCell>
              {criteria.map((col, colIndex) => (
                <TableCell key={col.id} className="px-2 py-1.5 text-center">
                  <div className="flex justify-center">
                    <PairCell
                      row={row}
                      col={col}
                      rowIndex={rowIndex}
                      colIndex={colIndex}
                      labelOf={labelOf}
                      onChange={onChange}
                    />
                  </div>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function PairwiseForm({ criteria, storedPairs, saving, onSave }) {
  const [edits, setEdits] = useState({})
  const pairs = upperPairs(criteria)
  const labelOf = (row, col) => {
    const key = pairKey(row, col)
    return edits[key] ?? storedPairs[key] ?? '1'
  }
  const isDirty = pairs.some(({ row, col, key }) => labelOf(row, col) !== storedPairs[key])
  const judgements = pairs.map(({ row, col, key }) => ({
    key,
    label: labelOf(row, col),
    rowText: criterionText(row),
    colText: criterionText(col),
  }))

  function handleSave() {
    const items = pairs.map(({ row, col }) => ({
      rowCriterionId: row.id,
      colCriterionId: col.id,
      value: labelOf(row, col),
    }))
    onSave(items, () => setEdits({}))
  }

  return (
    <SectionCard>
      <StepHeader
        number={1}
        title="Matriks perbandingan berpasangan (A)"
        formula={<Latex latex="a_{ji}=\frac{1}{a_{ij}}" />}
        meaning="Nilai aᵢⱼ menunjukkan seberapa penting kriteria baris dibanding kriteria kolom."
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <PairwiseTable
          criteria={criteria}
          labelOf={labelOf}
          onChange={(key, label) => setEdits((current) => ({ ...current, [key]: label }))}
        />
        <JudgementPanel judgements={judgements} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {isDirty && <StatusPill status="warning">Belum disimpan</StatusPill>}
        <LoadingButton pending={saving} icon={Calculator} onClick={handleSave}>
          Hitung dan simpan
        </LoadingButton>
      </div>
    </SectionCard>
  )
}
