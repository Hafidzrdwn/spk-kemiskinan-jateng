import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fmtRaw } from '@/lib/format'

export function SelectionBar({ count, onClear, onDelete }) {
  if (count === 0) return null

  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 rounded-table bg-brand-50 px-3 py-2">
      <span className="text-sm font-semibold text-brand-800">{fmtRaw(count)} dipilih</span>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onClear}>
          Batal pilih
        </Button>
        <Button variant="destructive" size="sm" onClick={onDelete}>
          <Trash2 />
          Hapus terpilih
        </Button>
      </div>
    </div>
  )
}
