import { Link } from 'react-router'
import { SectionCard } from '@/components/common/SectionCard'
import { Button } from '@/components/ui/button'
import { fmt } from '@/lib/format'
import { cn } from '@/lib/utils'

const BADGE_TONES = {
  top: 'bg-brand-100 text-brand-800',
  bottom: 'bg-danger-bg text-danger-fg',
}

function SeeAllButton() {
  return (
    <Button asChild variant="outline" size="sm">
      <Link to="/ranking">Lihat semua</Link>
    </Button>
  )
}

export function RankList({ title, items, tone, fallback }) {
  return (
    <SectionCard title={title} action={items && <SeeAllButton />}>
      {items ? (
        <ol data-testid={`rank-list-${tone}`} className="divide-y">
          {items.map((item) => (
            <li key={item.code} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span
                className={cn(
                  'num flex size-8 shrink-0 items-center justify-center rounded-full text-small font-semibold',
                  BADGE_TONES[tone],
                )}
              >
                {item.rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                <p className="text-caption text-muted-foreground">{item.code}</p>
              </div>
              <span className="num text-sm font-semibold text-ink">{fmt(item.value)}</span>
            </li>
          ))}
        </ol>
      ) : (
        fallback
      )}
    </SectionCard>
  )
}
