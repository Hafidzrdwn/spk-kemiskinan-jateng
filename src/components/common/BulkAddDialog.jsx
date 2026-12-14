import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { LoadingButton } from '@/components/common/LoadingButton'
import { StatusPill } from '@/components/common/StatusPill'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { fmtRaw } from '@/lib/format'

function PreviewTable({ rows, columns }) {
  return (
    <div className="max-h-[280px] overflow-y-auto rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Baris</TableHead>
            {columns.map((column) => (
              <TableHead key={column.key}>{column.label}</TableHead>
            ))}
            <TableHead className="w-full">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.line}>
              <TableCell className="num text-muted-foreground">{fmtRaw(row.line)}</TableCell>
              {columns.map((column) => (
                <TableCell key={column.key} className="max-w-[220px] truncate text-ink">
                  {row.values[column.key]}
                </TableCell>
              ))}
              <TableCell className="whitespace-normal">
                <StatusPill status={row.error ? 'danger' : 'success'}>
                  {row.error ?? 'Siap'}
                </StatusPill>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function BulkAddForm({
  title,
  description,
  formatHint,
  placeholder,
  columns,
  itemLabel,
  parse,
  onSave,
  onCancel,
}) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState(null)

  const rows = parse(text)
  const errorCount = rows.filter((row) => row.error).length
  const canSave = rows.length > 0 && errorCount === 0

  async function handleSave() {
    setSaving(true)
    setServerError(null)
    try {
      await onSave(rows.map((row) => row.values))
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid min-w-0 gap-5">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Textarea
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setServerError(null)
          }}
          placeholder={placeholder}
          aria-label={title}
          rows={6}
          autoFocus
          className="h-40 resize-none font-mono text-[13px]"
        />
        <p className="text-caption text-muted-foreground">{formatHint}</p>
      </div>
      {rows.length > 0 && <PreviewTable rows={rows} columns={columns} />}
      {serverError && (
        <Alert variant="destructive" className="border-danger-border bg-danger-bg">
          <CircleAlert />
          <AlertDescription className="text-danger-fg">{serverError}</AlertDescription>
        </Alert>
      )}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
          Batal
        </Button>
        <LoadingButton type="button" onClick={handleSave} pending={saving} disabled={!canSave}>
          Simpan {fmtRaw(rows.length)} {itemLabel}
        </LoadingButton>
      </DialogFooter>
    </div>
  )
}

export function BulkAddDialog({ open, onOpenChange, ...props }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px]">
        <BulkAddForm {...props} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
