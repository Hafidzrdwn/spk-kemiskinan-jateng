import { RowActions } from '@/components/common/RowActions'
import { TruncatedText } from '@/components/common/TruncatedText'
import { TypeBadge } from '@/components/common/TypeBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function CriteriaTable({ criteria, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Kode</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead>Satuan</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead className="w-full">Deskripsi</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {criteria.map((criterion) => (
            <TableRow key={criterion.id}>
              <TableCell className="font-semibold text-ink">{criterion.code}</TableCell>
              <TableCell className="text-ink">{criterion.name}</TableCell>
              <TableCell className="text-muted-foreground">{criterion.unit}</TableCell>
              <TableCell>
                <TypeBadge type={criterion.type} />
              </TableCell>
              <TableCell className="w-full max-w-0 text-muted-foreground">
                <TruncatedText text={criterion.description} />
              </TableCell>
              <TableCell>
                <RowActions onEdit={() => onEdit(criterion)} onDelete={() => onDelete(criterion)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
