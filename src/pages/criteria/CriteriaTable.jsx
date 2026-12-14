import { Loader2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { IconAction } from '@/components/common/IconAction'
import { InlineAddRow } from '@/components/common/InlineAddRow'
import { InlineEditCell } from '@/components/common/InlineEditCell'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { fieldError, fieldErrors } from '@/lib/validation'

const TYPE_OPTIONS = [
  { value: 'benefit', label: 'Benefit' },
  { value: 'cost', label: 'Cost' },
]

const TYPE_HINTS = {
  benefit: 'Benefit: Makin besar nilainya, makin diprioritaskan.',
  cost: 'Cost: Makin kecil nilainya, makin diprioritaskan.',
}

const ADD_FIELDS = [
  { key: 'code', label: 'Kode', className: 'w-[112px]' },
  { key: 'name', label: 'Nama', className: 'min-w-[220px]' },
  { key: 'unit', label: 'Satuan', className: 'min-w-[140px]' },
  { key: 'type', label: 'Jenis', options: TYPE_OPTIONS },
  { key: 'description', label: 'Deskripsi', className: 'w-full max-w-0' },
]

const COLUMN_COUNT = ADD_FIELDS.length + 2

function TypeSelect({ criterion, onUpdate }) {
  const [saving, setSaving] = useState(false)

  async function handleChange(type) {
    setSaving(true)
    try {
      await onUpdate(criterion.id, { type })
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Select value={criterion.type} onValueChange={handleChange} disabled={saving}>
      <Tooltip>
        <TooltipTrigger asChild>
          <SelectTrigger size="sm" aria-label={`Jenis ${criterion.code}`} className="w-[132px]">
            {saving && <Loader2 className="animate-spin text-brand-700" />}
            <SelectValue />
          </SelectTrigger>
        </TooltipTrigger>
        <TooltipContent>{TYPE_HINTS[criterion.type]}</TooltipContent>
      </Tooltip>
      <SelectContent>
        {TYPE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function CriterionRow({ criterion, selection, onUpdate, onDelete }) {
  const selected = selection.isSelected(criterion.id)

  const editCell = (field, label, props = {}) => (
    <InlineEditCell
      value={criterion[field]}
      label={`${label} ${criterion.code}`}
      validate={(value) => fieldError(field, value)}
      onSave={(value) => onUpdate(criterion.id, { [field]: value })}
      {...props}
    />
  )

  return (
    <TableRow data-state={selected ? 'selected' : undefined}>
      <TableCell>
        <Checkbox
          checked={selected}
          onCheckedChange={() => selection.toggle(criterion.id)}
          aria-label={`Pilih ${criterion.code}`}
        />
      </TableCell>
      <TableCell className="font-semibold text-ink">{editCell('code', 'Kode')}</TableCell>
      <TableCell className="text-ink">{editCell('name', 'Nama')}</TableCell>
      <TableCell className="text-muted-foreground">{editCell('unit', 'Satuan')}</TableCell>
      <TableCell>
        <TypeSelect criterion={criterion} onUpdate={onUpdate} />
      </TableCell>
      <TableCell className="w-full max-w-0 text-muted-foreground">
        {editCell('description', 'Deskripsi', { truncate: true })}
      </TableCell>
      <TableCell className="text-right">
        <IconAction
          label={`Hapus ${criterion.code}`}
          icon={Trash2}
          tone="danger"
          onClick={() => onDelete([criterion])}
        />
      </TableCell>
    </TableRow>
  )
}

export function CriteriaTable({ criteria, selection, onUpdate, onDelete, addRow }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-11">
              <Checkbox
                checked={selection.allSelected}
                onCheckedChange={selection.toggleAll}
                disabled={criteria.length === 0}
                aria-label="Pilih semua"
              />
            </TableHead>
            <TableHead>Kode</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead>Satuan</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead className="w-full">Deskripsi</TableHead>
            <TableHead>
              <span className="sr-only">Aksi</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {criteria.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={COLUMN_COUNT} className="py-6 text-center text-muted-foreground">
                Belum ada kriteria. Isi baris di bawah atau pakai Tambah banyak.
              </TableCell>
            </TableRow>
          )}
          {criteria.map((criterion) => (
            <CriterionRow
              key={criterion.id}
              criterion={criterion}
              selection={selection}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
          {addRow.isFull ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={COLUMN_COUNT} className="py-4 text-center text-muted-foreground">
                Batas 10 kriteria sudah tercapai.
              </TableCell>
            </TableRow>
          ) : (
            <InlineAddRow
              fields={ADD_FIELDS}
              defaults={{
                code: addRow.nextCode,
                name: '',
                unit: '',
                type: 'benefit',
                description: '',
              }}
              validate={fieldErrors}
              onSubmit={addRow.onSubmit}
              focusKey="name"
            />
          )}
        </TableBody>
      </Table>
    </div>
  )
}
