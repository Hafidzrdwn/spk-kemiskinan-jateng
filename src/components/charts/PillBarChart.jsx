import { fmtPercent } from '@/lib/format'
import { cn } from '@/lib/utils'

const TRACK_HEIGHT = 160
const RANK_COLORS = ['bg-brand-900', 'bg-brand-700', 'bg-brand-500', 'bg-brand-400']

function barColor(rank) {
  return RANK_COLORS[rank - 1] ?? 'bg-brand-300'
}

function PillBar({ code, weight, rank, maxWeight }) {
  const height = Math.max((weight / maxWeight) * TRACK_HEIGHT, 12)
  const percent = fmtPercent(weight)
  const isTop = rank === 1

  return (
    <div className="flex w-10 shrink-0 flex-col items-center gap-2">
      <span
        className={cn(
          'num flex h-6 items-center text-caption font-medium whitespace-nowrap',
          isTop ? 'rounded-chip border bg-card px-2 text-ink shadow-xs' : 'text-body',
        )}
      >
        {percent}
      </span>
      <div
        className="relative w-10 rounded-full border border-brand-200 bg-hatch"
        style={{ height: TRACK_HEIGHT }}
      >
        <div
          role="img"
          aria-label={`${code} ${percent}`}
          data-testid={`weight-bar-${code}`}
          data-rank={rank}
          className={cn('absolute inset-x-[-1px] bottom-[-1px] rounded-full', barColor(rank))}
          style={{ height }}
        />
      </div>
      <span className="text-caption font-semibold text-ink">{code}</span>
    </div>
  )
}

export function PillBarChart({ data }) {
  const maxWeight = Math.max(...data.map((item) => item.weight))

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-fit justify-center gap-4 px-2">
        {data.map((item) => (
          <PillBar key={item.code} {...item} maxWeight={maxWeight} />
        ))}
      </div>
    </div>
  )
}
