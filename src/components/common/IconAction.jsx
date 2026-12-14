import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const TONES = {
  default: 'text-muted-foreground hover:bg-brand-50 hover:text-brand-800',
  danger: 'text-muted-foreground hover:bg-danger-bg hover:text-danger-fg',
}

export function IconAction({
  label,
  icon: Icon,
  tone = 'default',
  pending = false,
  disabled = false,
  className,
  ...props
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          className={cn(TONES[tone], className)}
          {...props}
          disabled={pending || disabled}
        >
          {pending ? <Loader2 className="animate-spin" /> : <Icon />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
