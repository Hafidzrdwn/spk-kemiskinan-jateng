import { cn } from '@/lib/utils'

export function SectionCard({ title, action, children, className }) {
  return (
    <section className={cn('rounded-card border bg-card p-5', className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-title font-semibold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
