import { cn } from '@/lib/utils'

const TONES = {
  success: 'border-success-border bg-success-bg text-success-fg',
  warning: 'border-warning-border bg-warning-bg text-warning-fg',
  danger: 'border-danger-border bg-danger-bg text-danger-fg',
  neutral: 'border-neutral-border bg-neutral-bg text-neutral-fg',
}

const DOTS = {
  success: 'bg-success-fg',
  warning: 'bg-warning-fg',
  danger: 'bg-danger-fg',
  neutral: 'bg-neutral-fg',
}

export function StatusPill({ status = 'neutral', size = 'md', children }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        TONES[status],
        size === 'lg' ? 'h-8 px-3 text-small' : 'h-6 px-2.5 text-caption',
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', DOTS[status])} />
      {children}
    </span>
  )
}
