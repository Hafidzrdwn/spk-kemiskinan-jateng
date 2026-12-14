import { Lock } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { SessionCard } from '@/components/layout/SessionCard'
import { useWorkflow } from '@/hooks/useWorkflow'
import { NAV_GROUPS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

function NavItem({ item, active, locked, onNavigate }) {
  const Icon = item.icon

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={item.title}
        className={cn(
          'h-10 gap-3 rounded-input px-3 text-sm text-muted-foreground transition-colors duration-150 hover:bg-white/60 hover:text-ink data-[active=true]:bg-transparent data-[active=true]:font-semibold data-[active=true]:text-brand-700 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-[11px]! [&>svg]:size-[18px]',
          locked && 'opacity-55',
        )}
      >
        <Link to={item.path} aria-current={active ? 'page' : undefined} onClick={onNavigate}>
          <Icon strokeWidth={1.75} />
          <span>{item.title}</span>
          {locked && (
            <span className="ml-auto flex shrink-0 group-data-[collapsible=icon]:hidden">
              <Lock aria-label="terkunci" className="size-3" strokeWidth={1.75} />
            </span>
          )}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

const INDICATOR_HEIGHT = 24

// Satu batang indikator yang digeser ke menu aktif, agar perpindahannya meluncur halus.
function useActiveIndicator(pathname, openMobile) {
  const containerRef = useRef(null)
  const indicatorRef = useRef(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    const indicator = indicatorRef.current
    if (!container || !indicator) return

    function place() {
      const active = container.querySelector('[aria-current="page"]')
      indicator.style.opacity = active ? '1' : '0'
      if (!active) return
      const offset = active.getBoundingClientRect().top - container.getBoundingClientRect().top
      const top = offset + container.scrollTop + (active.offsetHeight - INDICATOR_HEIGHT) / 2
      indicator.style.transform = `translateY(${top}px)`
      requestAnimationFrame(() => (indicator.dataset.ready = 'true'))
    }

    place()
    const observer = new ResizeObserver(place)
    observer.observe(container)
    for (const child of container.children) observer.observe(child)
    return () => observer.disconnect()
  }, [pathname, openMobile])

  return { containerRef, indicatorRef }
}

export function AppSidebar() {
  const { pathname } = useLocation()
  const { openMobile, setOpenMobile } = useSidebar()
  const { isLoading, blockers } = useWorkflow()
  const closeMobile = () => setOpenMobile(false)
  const isLocked = (item) => Boolean(item.stage) && !isLoading && blockers[item.stage].length > 0
  const { containerRef, indicatorRef } = useActiveIndicator(pathname, openMobile)

  return (
    <Sidebar
      collapsible="icon"
      className="inset-y-7 left-7 h-auto overflow-hidden rounded-panel group-data-[side=left]:border-r-0"
    >
      <SidebarHeader className="px-4 pt-5 pb-3 group-data-[collapsible=icon]:px-5">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-9 shrink-0" />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-lg leading-6 font-bold text-ink">Timbang</p>
            <p className="text-caption text-muted-foreground">SPK AHP dan TOPSIS</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent ref={containerRef} className="relative [scrollbar-gutter:stable]">
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 h-6 w-[3px] rounded-r-full bg-brand-600 opacity-0 data-[ready=true]:transition-[transform,opacity] data-[ready=true]:duration-500 data-[ready=true]:ease-[cubic-bezier(0.34,1.36,0.64,1)] motion-reduce:transition-none!"
        />
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="px-3 group-data-[collapsible=icon]:px-[18px]">
            <SidebarGroupLabel className="px-3 text-label font-semibold text-muted-foreground uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <NavItem
                  key={item.path}
                  item={item}
                  active={pathname === item.path}
                  locked={isLocked(item)}
                  onNavigate={closeMobile}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-3 group-data-[collapsible=icon]:px-[18px] group-data-[collapsible=icon]:pb-4">
        <SessionCard />
      </SidebarFooter>
    </Sidebar>
  )
}
