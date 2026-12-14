import { Lock, Scale } from 'lucide-react'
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
      {active && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-3 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-600 group-data-[collapsible=icon]:-left-[18px]"
        />
      )}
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

export function AppSidebar() {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const { isLoading, blockers } = useWorkflow()
  const closeMobile = () => setOpenMobile(false)
  const isLocked = (item) => Boolean(item.stage) && !isLoading && blockers[item.stage].length > 0

  return (
    <Sidebar
      collapsible="icon"
      className="inset-y-7 left-7 h-auto overflow-hidden rounded-panel group-data-[side=left]:border-r-0"
    >
      <SidebarHeader className="px-4 pt-5 pb-3 group-data-[collapsible=icon]:px-5">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-800 text-white">
            <Scale className="size-[18px]" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="text-lg leading-6 font-bold text-ink">Timbang</p>
            <p className="text-caption text-muted-foreground">SPK AHP dan TOPSIS</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="[scrollbar-gutter:stable]">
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
