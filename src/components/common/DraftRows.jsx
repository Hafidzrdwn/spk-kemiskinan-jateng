import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { IconAction } from '@/components/common/IconAction'
import { LoadingButton } from '@/components/common/LoadingButton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TableCell, TableRow } from '@/components/ui/table'
import { fmtRaw } from '@/lib/format'
import { cn } from '@/lib/utils'
import { hasErrors } from '@/lib/validation'

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p
      id={id}
      className="mt-1 max-w-[240px] text-[11px] leading-4 whitespace-normal text-danger-fg"
    >
      {message}
    </p>
  )
}

function DraftField({ field, label, value, error, autoFocus, onChange, onKeyDown }) {
  const errorId = `${label.replaceAll(' ', '-')}-error`

  if (field.options) {
    return (
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger size="sm" aria-label={label} className="h-9 w-full min-w-[112px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {field.options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  return (
    <>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={field.label}
        aria-label={label}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        autoFocus={autoFocus}
        className="h-9 min-w-[96px] bg-card px-2.5"
      />
      <FieldError id={errorId} message={error} />
    </>
  )
}

export function DraftRows({
  drafts,
  fields,
  focusKey,
  validate,
  onSave,
  itemLabel,
  canAdd,
  leadingCells = 1,
}) {
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [saving, setSaving] = useState(false)

  function change(key, field, value) {
    drafts.update(key, field, value)
    setErrors((current) => ({ ...current, [key]: { ...current[key], [field]: null } }))
    setServerError(null)
  }

  function reset() {
    setErrors({})
    setServerError(null)
  }

  function cancel() {
    reset()
    drafts.clear()
  }

  async function save() {
    if (saving) return
    const values = drafts.rows.map((row) => row.values)
    const rowErrors = validate(values)
    setErrors(Object.fromEntries(drafts.rows.map((row, index) => [row.key, rowErrors[index]])))
    if (rowErrors.some(hasErrors)) return
    setSaving(true)
    setServerError(null)
    try {
      await onSave(values)
      cancel()
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    save()
  }

  if (drafts.rows.length === 0) return null

  const columnCount = leadingCells + fields.length + 1

  return (
    <>
      {drafts.rows.map((row, index) => (
        <TableRow key={row.key} className="bg-panel/50 hover:bg-panel/50">
          {Array.from({ length: leadingCells }, (_, cellIndex) => (
            <TableCell key={cellIndex} />
          ))}
          {fields.map((field) => (
            <TableCell key={field.key} className={cn('align-top', field.className)}>
              <DraftField
                field={field}
                label={`${field.label} baris ${index + 1}`}
                value={row.values[field.key]}
                error={errors[row.key]?.[field.key]}
                autoFocus={field.key === focusKey}
                onChange={(value) => change(row.key, field.key, value)}
                onKeyDown={handleKeyDown}
              />
            </TableCell>
          ))}
          <TableCell className="align-top">
            <div className="flex justify-end gap-1 pt-0.5">
              <IconAction
                label="Tambah baris"
                icon={Plus}
                disabled={!canAdd}
                onClick={() => drafts.add(row.key)}
              />
              <IconAction
                label="Hapus baris"
                icon={X}
                tone="danger"
                onClick={() => drafts.remove(row.key)}
              />
            </div>
          </TableCell>
        </TableRow>
      ))}
      <TableRow className="bg-panel/50 hover:bg-panel/50">
        <TableCell colSpan={columnCount}>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {serverError && (
              <p className="mr-auto text-[13px] whitespace-normal text-danger-fg">{serverError}</p>
            )}
            <Button variant="ghost" size="sm" onClick={cancel} disabled={saving}>
              Batal
            </Button>
            <LoadingButton size="sm" pending={saving} onClick={save}>
              Simpan {fmtRaw(drafts.rows.length)} {itemLabel}
            </LoadingButton>
          </div>
        </TableCell>
      </TableRow>
    </>
  )
}
