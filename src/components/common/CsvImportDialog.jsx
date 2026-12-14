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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fmtRaw } from '@/lib/format'

const PREVIEW_LIMIT = 50
const STATUS_PILLS = {
  new: { status: 'success', label: 'Baru' },
  update: { status: 'neutral', label: 'Diperbarui' },
}

function ErrorAlert({ messages }) {
  if (messages.length === 0) return null
  return (
    <Alert variant="destructive" className="border-danger-border bg-danger-bg">
      <CircleAlert />
      <AlertDescription className="max-h-40 overflow-y-auto text-danger-fg">
        <ul className="grid gap-1">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  )
}

function ModeOptions({ modes, value, onChange }) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="grid gap-3">
      {modes.map((mode) => (
        <Label
          key={mode.value}
          htmlFor={`csv-mode-${mode.value}`}
          className="flex cursor-pointer items-start gap-3 rounded-table border p-3 font-normal has-[[data-state=checked]]:border-brand-500 has-[[data-state=checked]]:bg-brand-50"
        >
          <RadioGroupItem id={`csv-mode-${mode.value}`} value={mode.value} className="mt-0.5" />
          <span className="grid gap-0.5">
            <span className="text-sm font-semibold text-ink">{mode.label}</span>
            <span className="text-caption text-muted-foreground">{mode.description}</span>
          </span>
        </Label>
      ))}
    </RadioGroup>
  )
}

function FileStep({ title, modes, onContinue, onCancel }) {
  const [file, setFile] = useState(null)
  const [mode, setMode] = useState(modes?.[0].value)
  const [reading, setReading] = useState(false)

  async function handleContinue() {
    setReading(true)
    try {
      onContinue(await file.text(), mode)
    } finally {
      setReading(false)
    }
  }

  return (
    <div className="grid min-w-0 gap-5">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>Pilih file CSV hasil Unduh template atau Ekspor CSV.</DialogDescription>
      </DialogHeader>
      <Input
        type="file"
        accept=".csv,text/csv"
        aria-label="File CSV"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
      />
      {modes && <ModeOptions modes={modes} value={mode} onChange={setMode} />}
      <DialogFooter>
        <Button variant="ghost" onClick={onCancel}>
          Batal
        </Button>
        <LoadingButton pending={reading} disabled={!file} onClick={handleContinue}>
          Lanjutkan
        </LoadingButton>
      </DialogFooter>
    </div>
  )
}

function PreviewTable({ rows, columns }) {
  return (
    <div className="max-h-[320px] overflow-auto rounded-table border">
      <Table>
        <TableHeader className="sticky top-0 z-10">
          <TableRow className="hover:bg-transparent">
            <TableHead>Baris</TableHead>
            {columns.map((column) => (
              <TableHead key={column.key}>{column.label}</TableHead>
            ))}
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.slice(0, PREVIEW_LIMIT).map((row) => (
            <TableRow key={row.line}>
              <TableCell className="num text-muted-foreground">{fmtRaw(row.line)}</TableCell>
              {columns.map((column) => (
                <TableCell key={column.key} className={column.className}>
                  {column.render(row)}
                </TableCell>
              ))}
              <TableCell>
                <StatusPill status={STATUS_PILLS[row.status].status}>
                  {STATUS_PILLS[row.status].label}
                </StatusPill>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function PreviewStep({ title, result, summary, columns, onApply, onBack, onCancel }) {
  const [applying, setApplying] = useState(false)
  const [applyError, setApplyError] = useState(null)
  const canApply = result.errors.length === 0 && result.rows.length > 0

  async function handleApply() {
    setApplying(true)
    setApplyError(null)
    try {
      await onApply(result)
    } catch (error) {
      setApplyError(error.message)
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="grid min-w-0 gap-4">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{summary}</DialogDescription>
      </DialogHeader>
      <ErrorAlert messages={applyError ? [applyError, ...result.errors] : result.errors} />
      {result.rows.length > 0 && <PreviewTable rows={result.rows} columns={columns} />}
      {result.rows.length > PREVIEW_LIMIT && (
        <p className="text-caption text-muted-foreground">
          Menampilkan {PREVIEW_LIMIT} dari {fmtRaw(result.rows.length)} baris.
        </p>
      )}
      <DialogFooter>
        <Button variant="ghost" onClick={onBack} disabled={applying} className="sm:mr-auto">
          Kembali
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={applying}>
          Batal
        </Button>
        <LoadingButton pending={applying} disabled={!canApply} onClick={handleApply}>
          Terapkan
        </LoadingButton>
      </DialogFooter>
    </div>
  )
}

export function CsvImportDialog({
  open,
  onOpenChange,
  title,
  modes,
  parse,
  summarize,
  columns,
  onApply,
}) {
  const [result, setResult] = useState(null)
  const [wasOpen, setWasOpen] = useState(open)
  const close = () => onOpenChange(false)

  // Pratinjau lama dibuang saat dibuka, bukan saat ditutup, agar isi tidak berganti selama animasi tutup.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setResult(null)
  }

  async function handleApply(parsed) {
    await onApply(parsed)
    close()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={result ? 'sm:max-w-[720px]' : undefined}>
        {result ? (
          <PreviewStep
            title={title}
            result={result}
            summary={summarize(result.summary)}
            columns={columns}
            onApply={handleApply}
            onBack={() => setResult(null)}
            onCancel={close}
          />
        ) : (
          <FileStep
            title={title}
            modes={modes}
            onContinue={(text, mode) => setResult(parse(text, mode))}
            onCancel={close}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
