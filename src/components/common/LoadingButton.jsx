import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LoadingButton({
  pending = false,
  icon: Icon,
  disabled = false,
  children,
  ...props
}) {
  return (
    <Button {...props} disabled={pending || disabled} aria-busy={pending || undefined}>
      {pending ? <Loader2 className="animate-spin" /> : Icon && <Icon />}
      {children}
    </Button>
  )
}
