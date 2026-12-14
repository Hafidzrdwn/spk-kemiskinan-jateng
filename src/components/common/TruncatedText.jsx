import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export function TruncatedText({ text, emptyText = 'Tidak ada' }) {
  if (!text) return <span className="text-subtle">{emptyText}</span>

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="block truncate">{text}</span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  )
}
