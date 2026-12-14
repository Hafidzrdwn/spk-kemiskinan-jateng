import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { TruncatedText } from '@/components/common/TruncatedText'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

function DisplayText({ text, truncate }) {
  if (truncate) return <TruncatedText text={text} />
  if (!text) return <span className="text-subtle">Tidak ada</span>
  return <span>{text}</span>
}

export function InlineEditCell({ value, label, validate, onSave, truncate = false, className }) {
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const isEditing = draft !== null
  const savedText = value ?? ''

  function open() {
    setDraft(savedText)
    setError(null)
  }

  function close() {
    setDraft(null)
    setError(null)
  }

  async function commit() {
    if (saving) return
    if (draft.trim() === savedText.trim()) {
      close()
      return
    }
    const validationError = validate(draft)
    if (validationError) {
      setError(validationError)
      return
    }
    setSaving(true)
    try {
      await onSave(draft)
      close()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  }

  function handleChange(event) {
    setDraft(event.target.value)
    setError(null)
  }

  // Blur tidak mengulang simpan yang baru gagal agar error tetap terbaca dan tidak ada request berulang.
  function handleBlur() {
    if (!error) commit()
  }

  if (isEditing) {
    return (
      <div className={cn('grid gap-1', className)}>
        <div className="relative">
          <Input
            value={draft}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            readOnly={saving}
            aria-label={label}
            aria-invalid={Boolean(error)}
            autoFocus
            className={cn('h-9 min-w-[96px] border-brand-500 px-2.5', saving && 'pr-8 opacity-70')}
          />
          {saving && (
            <Loader2 className="absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-brand-700" />
          )}
        </div>
        {error && (
          <p className="max-w-[240px] text-[11px] leading-4 whitespace-normal text-danger-fg">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={open}
      aria-label={`${label}: ${savedText || 'Tidak ada'}`}
      className={cn(
        '-mx-2 flex h-9 w-[calc(100%+1rem)] cursor-text items-center rounded-chip px-2 text-left transition-colors duration-150 outline-none hover:outline hover:outline-1 hover:outline-brand-200 focus-visible:ring-[3px] focus-visible:ring-brand-500/40',
        className,
      )}
    >
      <span className="min-w-0 flex-1">
        <DisplayText text={value} truncate={truncate} />
      </span>
    </button>
  )
}
