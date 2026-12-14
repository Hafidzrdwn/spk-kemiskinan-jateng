import { cn } from '@/lib/utils'

const TYPES = {
  benefit: { label: 'Benefit', className: 'bg-brand-100 text-brand-800' },
  cost: { label: 'Cost', className: 'bg-neutral-bg text-neutral-fg' },
}

export function TypeBadge({ type }) {
  const { label, className } = TYPES[type]
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-caption font-medium',
        className,
      )}
    >
      {label}
    </span>
  )
}
