import { Check, ChevronDown, Layers, Settings2 } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useSessions } from '@/hooks/useSessions'
import { fmtRaw } from '@/lib/format'
import { findNavItem } from '@/lib/navigation'

function SessionOption({ session, active, onSelect }) {
  return (
    <DropdownMenuItem onSelect={() => onSelect(session)} className="h-auto gap-3 py-2">
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate text-sm font-medium text-ink">{session.name}</span>
        <span className="text-caption text-muted-foreground">
          {fmtRaw(session.criteriaCount)} kriteria · {fmtRaw(session.alternativesCount)} alternatif
        </span>
      </span>
      {active && <Check className="size-4 shrink-0 text-brand-700" />}
    </DropdownMenuItem>
  )
}

function SessionSwitcher({ sessions, activeSessionId, onSelect }) {
  const active = sessions.find((session) => session.id === activeSessionId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-9 max-w-[45%] cursor-pointer items-center gap-2 rounded-full border border-border-strong px-3.5 text-small font-medium text-ink outline-none hover:bg-brand-50 focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-brand-50">
        <Layers className="size-4 shrink-0 text-brand-700" strokeWidth={1.75} />
        <span className="truncate">{active?.name ?? 'Pilih session'}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[300px]">
        <DropdownMenuLabel className="text-caption font-normal text-muted-foreground">
          Ganti session
        </DropdownMenuLabel>
        <div className="max-h-[320px] overflow-y-auto">
          {sessions.map((session) => (
            <SessionOption
              key={session.id}
              session={session}
              active={session.id === activeSessionId}
              onSelect={onSelect}
            />
          ))}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/sessions">
            <Settings2 />
            Kelola session
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Topbar() {
  const { pathname } = useLocation()
  const { activeSessionId, setActiveSessionId } = useActiveSession()
  const { data: sessions = [] } = useSessions()
  const current = findNavItem(pathname)

  function handleSelect(session) {
    if (session.id === activeSessionId) return
    setActiveSessionId(session.id)
    toast.success(`Session ${session.name} sekarang aktif.`)
  }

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
      {sessions.length > 0 && (
        <SessionSwitcher
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelect={handleSelect}
        />
      )}
    </header>
  )
}
