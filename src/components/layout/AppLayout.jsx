import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { Topbar } from '@/components/layout/Topbar'

const SIDEBAR_SIZES = { '--sidebar-width': '248px', '--sidebar-width-icon': '76px' }

export function AppLayout() {
  const { pathname } = useLocation()
  const scrollRef = useRef(null)

  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <SidebarProvider className="min-h-0 bg-canvas p-4" style={SIDEBAR_SIZES}>
      <div className="flex h-[calc(100dvh-32px)] w-full gap-3 rounded-shell bg-shell p-3 shadow-shell">
        <AppSidebar />
        <SidebarInset className="min-w-0 overflow-hidden rounded-panel bg-panel">
          <div className="px-6 pt-6">
            <Topbar />
          </div>
          <div
            ref={scrollRef}
            className="flex flex-1 flex-col overflow-y-auto px-6 pt-6 pb-5 [scrollbar-gutter:stable]"
          >
            <div key={pathname} className="page-enter flex-1">
              <Outlet />
            </div>
            <footer className="mt-10 text-caption text-muted-foreground">
              © 2026 Kelompok 2 SPK · Timbang, aplikasi SPK AHP dan TOPSIS
            </footer>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
