import { Latex } from '@/components/calc/Latex'
import { useInspect } from '@/components/calc/InspectProvider'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { buildInspection } from '@/lib/inspectors'

export function InspectCell({ kind, params = {}, label, children }) {
  const { results, inspect } = useInspect()

  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Detail rumus ${label}`}
          onClick={() => inspect(kind, params)}
          className="num -mx-1.5 -my-0.5 cursor-pointer rounded-[6px] px-1.5 py-0.5 underline decoration-brand-300 decoration-dotted underline-offset-4 transition-colors duration-150 ease-out outline-none hover:bg-brand-50 hover:text-brand-800 focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent
        arrow={false}
        sideOffset={6}
        className="max-w-[420px] rounded-[14px] border bg-card p-3 text-ink shadow-popover"
      >
        <Latex latex={buildInspection(kind, params, results).general} className="text-sm" />
        <p className="mt-2 text-caption text-muted-foreground">
          Klik untuk melihat substitusi angka
        </p>
      </TooltipContent>
    </Tooltip>
  )
}
