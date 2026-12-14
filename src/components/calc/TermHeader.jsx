import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { findTerm } from '@/lib/glossary'

export function TermHeader({ term, children = term }) {
  const entry = findTerm(term)
  if (!entry) return children

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className="cursor-help underline decoration-subtle decoration-dashed underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <span className="block font-semibold">{entry.name}</span>
        {entry.short}
      </TooltipContent>
    </Tooltip>
  )
}
