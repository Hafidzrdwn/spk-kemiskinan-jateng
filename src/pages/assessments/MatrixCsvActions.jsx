import { useMutation } from '@tanstack/react-query'
import { Download, Upload } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { createAlternativesMany } from '@/api/alternatives'
import { upsertCells } from '@/api/assessments'
import { CsvImportDialog } from '@/components/common/CsvImportDialog'
import { Button } from '@/components/ui/button'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { buildCsv, parseCsv, slugify } from '@/lib/csv'
import { downloadText } from '@/lib/download'
import { fmtRaw } from '@/lib/format'
import { nextPosition } from '@/lib/utils'

const MODES = [
  {
    value: 'update_only',
    label: 'Perbarui yang sudah ada',
    description: 'Hanya mengisi nilai alternatif yang sudah ada di session.',
  },
  {
    value: 'upsert',
    label: 'Perbarui dan tambah baru',
    description: 'Alternatif yang belum ada akan dibuat otomatis.',
  },
]

function matrixRows({ alternatives, assessments }) {
  return alternatives.map((alternative) => ({
    code: alternative.code,
    name: alternative.name,
    values: Object.fromEntries(
      assessments
        .filter((cell) => cell.alternative_id === alternative.id)
        .map((cell) => [cell.criterion_id, Number(cell.value)]),
    ),
  }))
}

async function createNewAlternatives(sessionId, rows, startPosition) {
  const newRows = rows.filter((row) => row.status === 'new')
  if (newRows.length === 0) return new Map()
  const inputs = newRows.map(({ code, name }) => ({ code, name }))
  const created = await createAlternativesMany(sessionId, inputs, startPosition)
  return new Map(created.map((alternative) => [alternative.code, alternative.id]))
}

async function applyMatrixImport({ sessionId, rows, startPosition }) {
  const createdIds = await createNewAlternatives(sessionId, rows, startPosition)
  const cells = rows.flatMap((row) =>
    Object.entries(row.values).map(([criterionId, value]) => ({
      sessionId,
      alternativeId: row.alternativeId ?? createdIds.get(row.code),
      criterionId: Number(criterionId),
      value,
    })),
  )
  await upsertCells(cells)
}

function previewColumns(criteria) {
  return [
    { key: 'code', label: 'Kode', className: 'font-semibold text-ink', render: (row) => row.code },
    { key: 'name', label: 'Nama', className: 'max-w-[200px] truncate', render: (row) => row.name },
    ...criteria.map((criterion) => ({
      key: criterion.id,
      label: criterion.code,
      className: 'num text-right',
      render: (row) =>
        row.values[criterion.id] === undefined ? (
          <span className="text-subtle">Tidak diubah</span>
        ) : (
          fmtRaw(row.values[criterion.id])
        ),
    })),
  ]
}

function summarize(summary) {
  return `${fmtRaw(summary.total)} baris dibaca · ${fmtRaw(summary.newCount)} alternatif baru · ${fmtRaw(summary.updateCount)} diperbarui · ${fmtRaw(summary.cellCount)} sel akan diisi`
}

export function MatrixCsvActions({ session, bundle }) {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const [open, setOpen] = useState(false)
  const importMatrix = useMutation({
    mutationFn: applyMatrixImport,
    onSettled: () => refresh({ withCounts: true }),
  })

  const { criteria, alternatives } = bundle
  const slug = slugify(session?.name ?? '')

  function download(prefix, withValues) {
    downloadText(`${prefix}_${slug}.csv`, buildCsv(matrixRows(bundle), criteria, { withValues }))
  }

  async function handleApply(result) {
    await importMatrix.mutateAsync({
      sessionId: activeSessionId,
      rows: result.rows,
      startPosition: nextPosition(alternatives),
    })
    const { newCount, cellCount } = result.summary
    toast.success(
      `Impor selesai. ${fmtRaw(newCount)} alternatif baru dan ${fmtRaw(cellCount)} sel diperbarui.`,
    )
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Upload />
        Impor CSV
      </Button>
      <Button variant="outline" onClick={() => download('template_matriks', false)}>
        <Download />
        Unduh template
      </Button>
      <Button
        variant="outline"
        disabled={alternatives.length === 0}
        onClick={() => download('matriks', true)}
      >
        <Download />
        Ekspor CSV
      </Button>
      <CsvImportDialog
        open={open}
        onOpenChange={setOpen}
        title="Impor CSV matriks"
        modes={MODES}
        parse={(text, mode) => parseCsv(text, { criteria, alternatives, mode })}
        summarize={summarize}
        columns={previewColumns(criteria)}
        onApply={handleApply}
      />
    </>
  )
}
