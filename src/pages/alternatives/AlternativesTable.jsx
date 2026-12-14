import { RowActions } from '@/components/common/RowActions'
import { TruncatedText } from '@/components/common/TruncatedText'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function AlternativesTable({ alternatives, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Kode</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead className="w-full">Deskripsi</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alternatives.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                Tidak ada alternatif yang cocok.
              </TableCell>
            </TableRow>
          )}
          {alternatives.map((alternative) => (
            <TableRow key={alternative.id}>
              <TableCell className="font-semibold text-ink">{alternative.code}</TableCell>
              <TableCell className="text-ink">{alternative.name}</TableCell>
              <TableCell className="w-full max-w-0 text-muted-foreground">
                <TruncatedText text={alternative.description} />
              </TableCell>
              <TableCell>
                <RowActions
                  onEdit={() => onEdit(alternative)}
                  onDelete={() => onDelete(alternative)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
