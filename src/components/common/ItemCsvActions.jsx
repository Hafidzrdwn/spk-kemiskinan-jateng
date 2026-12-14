import { useMutation } from '@tanstack/react-query'
import { Download, Upload } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { CsvImportDialog } from '@/components/common/CsvImportDialog'
import { Button } from '@/components/ui/button'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { slugify } from '@/lib/csv'
import { downloadText } from '@/lib/download'
import { fmtRaw } from '@/lib/format'

function toColumn({ key, label, format = (value) => value }) {
  return {
    key,
    label,
    className: 'max-w-[220px] truncate',
    render: (row) => {
      const value = row.status === 'new' ? row.record[key] : row.values[key]
      if (value === undefined) return <span className="text-subtle">Tidak diubah</span>
      return format(value)
    },
  }
}

export function ItemCsvActions({ itemLabel, sessionName, items, fields, parse, build, upsert }) {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const [open, setOpen] = useState(false)
  const importItems = useMutation({
    mutationFn: (records) => upsert(activeSessionId, records),
    onSettled: () => refresh({ withCounts: true }),
  })

  const columns = [
    { key: 'code', label: 'Kode', className: 'font-semibold text-ink', render: (row) => row.code },
    ...fields.map(toColumn),
  ]

  async function handleApply(result) {
    await importItems.mutateAsync(result.rows.map((row) => row.record))
    const { newCount, updateCount } = result.summary
    toast.success(
      `Impor selesai. ${fmtRaw(newCount)} ${itemLabel} baru dan ${fmtRaw(updateCount)} diperbarui.`,
    )
  }

  function handleDownload() {
    downloadText(`template_${itemLabel}_${slugify(sessionName)}.csv`, build(items))
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Upload />
        Impor CSV
      </Button>
      <Button variant="outline" onClick={handleDownload}>
        <Download />
        Unduh template
      </Button>
      <CsvImportDialog
        open={open}
        onOpenChange={setOpen}
        title={`Impor CSV ${itemLabel}`}
        parse={(text) => parse(text, items)}
        summarize={(summary) =>
          `${fmtRaw(summary.total)} baris dibaca · ${fmtRaw(summary.newCount)} ${itemLabel} baru · ${fmtRaw(summary.updateCount)} diperbarui`
        }
        columns={columns}
        onApply={handleApply}
      />
    </>
  )
}
