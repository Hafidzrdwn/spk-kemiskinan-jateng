import { Trash2 } from 'lucide-react'
import { DraftRows } from '@/components/common/DraftRows'
import { IconAction } from '@/components/common/IconAction'
import { InlineEditCell } from '@/components/common/InlineEditCell'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fieldError } from '@/lib/validation'

const DRAFT_FIELDS = [
  { key: 'code', label: 'Kode', className: 'w-[112px]' },
  { key: 'name', label: 'Nama', className: 'min-w-[260px]' },
  { key: 'description', label: 'Deskripsi', className: 'w-full max-w-0' },
]

const COLUMN_COUNT = DRAFT_FIELDS.length + 2

function AlternativeRow({ alternative, selection, onUpdate, onDelete }) {
  const selected = selection.isSelected(alternative.id)

  const editCell = (field, label, props = {}) => (
    <InlineEditCell
      value={alternative[field]}
      label={`${label} ${alternative.code}`}
      validate={(value) => fieldError(field, value)}
      onSave={(value) => onUpdate(alternative.id, { [field]: value })}
      {...props}
    />
  )

  return (
    <TableRow data-state={selected ? 'selected' : undefined}>
      <TableCell>
        <Checkbox
          checked={selected}
          onCheckedChange={() => selection.toggle(alternative.id)}
          aria-label={`Pilih ${alternative.code}`}
        />
      </TableCell>
      <TableCell className="font-semibold text-ink">{editCell('code', 'Kode')}</TableCell>
      <TableCell className="text-ink">{editCell('name', 'Nama')}</TableCell>
      <TableCell className="w-full max-w-0 text-muted-foreground">
        {editCell('description', 'Deskripsi', { truncate: true })}
      </TableCell>
      <TableCell className="text-right">
        <IconAction
          label={`Hapus ${alternative.code}`}
          icon={Trash2}
          tone="danger"
          onClick={() => onDelete([alternative])}
        />
      </TableCell>
    </TableRow>
  )
}

function MessageRow({ children }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={COLUMN_COUNT} className="py-6 text-center text-muted-foreground">
        {children}
      </TableCell>
    </TableRow>
  )
}

export function AlternativesTable({
  alternatives,
  isFiltered,
  selection,
  onUpdate,
  onDelete,
  draftRows,
}) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-11">
              <Checkbox
                checked={selection.allSelected}
                onCheckedChange={selection.toggleAll}
                disabled={alternatives.length === 0}
                aria-label="Pilih semua"
              />
            </TableHead>
            <TableHead>Kode</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead className="w-full">Deskripsi</TableHead>
            <TableHead>
              <span className="sr-only">Aksi</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alternatives.length === 0 && (isFiltered || draftRows.drafts.rows.length === 0) && (
            <MessageRow>
              {isFiltered
                ? 'Tidak ada alternatif yang cocok.'
                : 'Belum ada alternatif. Klik Tambah alternatif untuk mulai.'}
            </MessageRow>
          )}
          {alternatives.map((alternative) => (
            <AlternativeRow
              key={alternative.id}
              alternative={alternative}
              selection={selection}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
          <DraftRows fields={DRAFT_FIELDS} focusKey="name" itemLabel="alternatif" {...draftRows} />
        </TableBody>
      </Table>
    </div>
  )
}
