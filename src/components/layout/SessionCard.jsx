import { Layers } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useSessions } from '@/hooks/useSessions'

function CollapsedSessionButton({ label }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to="/sessions"
          aria-label={label}
          className="flex size-10 items-center justify-center rounded-full bg-session text-white transition-colors duration-150 hover:bg-brand-900 focus-visible:ring-[3px] focus-visible:ring-brand-500/40 focus-visible:outline-none"
        >
          <Layers className="size-[18px]" strokeWidth={1.75} />
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

export function SessionCard() {
  const { activeSessionId } = useActiveSession()
  const { data: sessions } = useSessions()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const session = sessions?.find((item) => item.id === activeSessionId)

  if (state === 'collapsed' && !isMobile) {
    return <CollapsedSessionButton label={session?.name ?? 'Belum ada session aktif'} />
  }

  return (
    <div className="rounded-[18px] bg-session p-4 text-white">
      <p className="text-caption font-medium text-white/60">Session aktif</p>
      <p className="mt-1 line-clamp-2 text-title font-semibold">
        {session?.name ?? 'Belum ada session aktif'}
      </p>
      <Button asChild className="mt-4 w-full bg-brand-600 hover:bg-brand-500">
        <Link to="/sessions" onClick={() => setOpenMobile(false)}>
          {session ? 'Ganti session' : 'Pilih session'}
        </Link>
      </Button>
    </div>
  )
}
