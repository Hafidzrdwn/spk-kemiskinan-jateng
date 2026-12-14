import { Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { LoadingButton } from '@/components/common/LoadingButton'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TableCell, TableRow } from '@/components/ui/table'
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

function AddField({ field, value, error, onChange, onKeyDown, inputRef }) {
  const errorId = `add-${field.key}-error`

  if (field.options) {
    return (
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger size="sm" aria-label={field.label} className="h-9 w-full min-w-[112px]">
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
        ref={inputRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={field.label}
        aria-label={field.label}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-9 min-w-[96px] bg-card px-2.5"
      />
      <FieldError id={errorId} message={error} />
    </>
  )
}

export function InlineAddRow({ fields, defaults, validate, onSubmit, focusKey, leadingCells = 1 }) {
  const [edits, setEdits] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const focusRef = useRef(null)

  const values = { ...defaults, ...edits }

  function update(key, value) {
    setEdits((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: null, server: null }))
  }

  async function submit() {
    if (saving) return
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    setSaving(true)
    try {
      await onSubmit(values)
      setEdits({})
      focusRef.current?.focus()
    } catch (saveError) {
      setErrors({ server: saveError.message })
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    submit()
  }

  return (
    <TableRow className="bg-panel/50 hover:bg-panel/50">
      {Array.from({ length: leadingCells }, (_, index) => (
        <TableCell key={index} />
      ))}
      {fields.map((field) => (
        <TableCell key={field.key} className={cn('align-top', field.className)}>
          <AddField
            field={field}
            value={values[field.key]}
            error={errors[field.key] ?? (field.key === focusKey ? errors.server : null)}
            onChange={(value) => update(field.key, value)}
            onKeyDown={handleKeyDown}
            inputRef={field.key === focusKey ? focusRef : undefined}
          />
        </TableCell>
      ))}
      <TableCell className="text-right align-top">
        <LoadingButton size="sm" icon={Plus} pending={saving} onClick={submit}>
          Tambah
        </LoadingButton>
      </TableCell>
    </TableRow>
  )
}
