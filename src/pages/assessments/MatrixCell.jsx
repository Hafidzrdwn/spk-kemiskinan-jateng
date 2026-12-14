import { useMutation } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { saveCell } from '@/api/assessments'
import { Input } from '@/components/ui/input'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { fmtFull, fmtRaw, parseInputNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

function toInputText(value) {
  return value === null ? '' : fmtFull(value)
}

export function MatrixCell({ sessionId, alternative, criterion, value }) {
  const refresh = useRefreshSession()
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(null)
  const save = useMutation({ mutationFn: saveCell, onSuccess: () => refresh() })

  const isEditing = draft !== null
  const label = `Nilai ${alternative.name} pada ${criterion.code}`

  function open() {
    setDraft(toInputText(value))
    setError(null)
  }

  function close() {
    setDraft(null)
    setError(null)
  }

  function commit() {
    if (!isEditing || save.isPending) return
    const parsed = parseInputNumber(draft)
    if (parsed.error) {
      setError(parsed.error)
      return
    }
    if (parsed.value === value) {
      close()
      return
    }
    save.mutate(
      { sessionId, alternativeId: alternative.id, criterionId: criterion.id, value: parsed.value },
      {
        onSuccess: close,
        onError: (saveError) => {
          toast.error(saveError.message)
          close()
        },
      },
    )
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

  if (isEditing) {
    return (
      <div className="grid gap-1">
        <div className={cn('relative', save.isPending && 'opacity-60')}>
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commit}
            disabled={save.isPending}
            aria-label={label}
            aria-invalid={Boolean(error)}
            inputMode="decimal"
            autoFocus
            className={cn('num h-9 border-brand-500 text-right', save.isPending && 'pl-8')}
          />
          {save.isPending && (
            <Loader2 className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 animate-spin text-brand-700" />
          )}
        </div>
        {error && (
          <p className="max-w-[160px] text-[11px] leading-4 whitespace-normal text-danger-fg">
            {error}
          </p>
        )}
      </div>
    )
  }

  const isEmpty = value === null
  return (
    <button
      type="button"
      onClick={open}
      aria-label={`${label}: ${isEmpty ? 'Kosong' : fmtRaw(value)}`}
      className={cn(
        'num flex h-9 w-full cursor-text items-center justify-end rounded-chip px-2.5 text-right transition-colors duration-150 outline-none hover:outline hover:outline-1 hover:outline-brand-200 focus-visible:ring-[3px] focus-visible:ring-brand-500/40',
        isEmpty ? 'bg-warning-bg/60 text-caption text-muted-foreground' : 'text-ink',
      )}
    >
      {isEmpty ? 'Kosong' : fmtRaw(value)}
    </button>
  )
}
