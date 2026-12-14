import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function StatCard({ title, value, caption, chip, to, variant = 'default' }) {
  const isHero = variant === 'hero'

  return (
    <div
      className={cn(
        'flex h-full min-h-[136px] flex-col justify-between gap-3 rounded-card p-5',
        isHero ? 'bg-hero text-white' : 'border bg-card',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className={cn('text-title font-semibold', isHero ? 'text-white' : 'text-ink')}>
          {title}
        </h3>
        {to && (
          <Button
            asChild
            variant="icon-circle"
            size="icon"
            className={cn(isHero && 'border-transparent bg-white text-brand-900 hover:bg-white/90')}
          >
            <Link to={to} aria-label={`Buka ${title}`}>
              <ArrowUpRight strokeWidth={1.75} />
            </Link>
          </Button>
        )}
      </div>
      <div
        className={cn(
          'num text-display font-semibold break-words',
          isHero ? 'text-white' : 'text-ink',
        )}
      >
        {value}
      </div>
      {(caption || chip) && (
        <div
          className={cn(
            'flex flex-wrap items-center gap-2 text-caption font-medium',
            isHero ? 'text-white/80' : 'text-muted-foreground',
          )}
        >
          {chip && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-chip border px-2 py-0.5 [&_svg]:size-3',
                isHero ? 'border-white/20 bg-white/15 text-white' : 'border-border text-body',
              )}
            >
              {chip}
            </span>
          )}
          {caption}
        </div>
      )}
    </div>
  )
}
