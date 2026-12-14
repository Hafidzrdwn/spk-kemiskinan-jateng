import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function LockedPanel({ blockers }) {
  return (
    <section className="max-w-[640px] rounded-card border bg-card p-5">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-warning-bg text-warning-fg">
          <Lock className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h2 className="text-h2 font-semibold text-ink">Menu ini masih terkunci</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Selesaikan langkah berikut agar menu ini terbuka.
          </p>
        </div>
      </div>
      <ul className="mt-5 divide-y border-t">
        {blockers.map((blocker) => (
          <li
            key={blocker.message}
            className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0"
          >
            <p className="min-w-0 flex-1 text-sm text-body">{blocker.message}</p>
            <Button asChild variant="outline" size="sm">
              <Link to={blocker.to}>{blocker.label}</Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
