import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Latex } from '@/components/calc/Latex'
import { findNavItem } from '@/lib/navigation'

export function TermItem({ entry }) {
  const pageTitle = findNavItem(entry.page)?.title

  return (
    <article
      data-testid="glossary-term"
      data-term={entry.term}
      className="flex flex-col gap-2 rounded-table border p-4"
    >
      <div>
        <h3 className="text-title font-semibold text-ink">{entry.term}</h3>
        <p className="text-small text-muted-foreground">{entry.name}</p>
      </div>
      <p className="text-sm text-body">{entry.long}</p>
      {entry.formula && (
        <div className="overflow-x-auto rounded-[10px] bg-panel px-3 py-2 [&_.katex-display]:my-0">
          <Latex latex={entry.formula} display />
        </div>
      )}
      {pageTitle && (
        <Link
          to={entry.page}
          className="mt-auto inline-flex w-fit items-center gap-1 pt-1 text-small font-semibold text-brand-700 hover:underline"
        >
          Dipakai di {pageTitle}
          <ArrowRight className="size-3.5" strokeWidth={2} />
        </Link>
      )}
    </article>
  )
}
