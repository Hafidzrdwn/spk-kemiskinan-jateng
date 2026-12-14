import { Layers } from 'lucide-react'
import { useLocation } from 'react-router'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useSessions } from '@/hooks/useSessions'
import { findNavItem } from '@/lib/navigation'

export function Topbar() {
  const { pathname } = useLocation()
  const { activeSessionId } = useActiveSession()
  const { data: sessions } = useSessions()
  const current = findNavItem(pathname)
  const session = sessions?.find((item) => item.id === activeSessionId)

  return (
    <header className="flex h-16 items-center justify-between gap-4 rounded-card bg-card px-4">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger
          aria-label="Buka tutup sidebar"
          className="size-9 rounded-full border border-border-strong text-body"
        />
        {current && (
          <nav aria-label="Breadcrumb" className="truncate text-small text-muted-foreground">
            {current.group}
            <span className="mx-1.5 text-subtle">/</span>
            <span className="font-semibold text-ink">{current.title}</span>
          </nav>
        )}
      </div>
      {session && (
        <span className="inline-flex h-9 max-w-[45%] items-center gap-2 rounded-full border border-border-strong px-3.5 text-small font-medium text-ink">
          <Layers className="size-4 shrink-0 text-brand-700" strokeWidth={1.75} />
          <span className="truncate">{session.name}</span>
        </span>
      )}
    </header>
  )
}
