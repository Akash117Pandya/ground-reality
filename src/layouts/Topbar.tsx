import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, ChevronRight, CircleHelp, Menu, Search, X } from 'lucide-react'
import { NAV_GROUPS, NAV_ITEMS } from '@/constants/navigation'
import { useApp } from '@/context/AppContext'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/utils/cn'
import { ConstituencySelector } from '@/components/filters/ConstituencySelector'
import { DateRangeSelector } from '@/components/filters/DateRangeSelector'
import type { DateRangeValue } from '@/constants/navigation'
import { NotificationPanel } from '@/components/navigation/NotificationPanel'
import { UserMenu } from '@/components/navigation/UserMenu'
import { GlobalSearch } from '@/components/search/GlobalSearch'
import { HelpDialog } from '@/components/navigation/HelpDialog'
import { DataModeSelector } from '@/components/realworld/DataModeSelector'

type Panel = 'notifications' | 'user' | 'help' | null

export function Topbar() {
  const { pathname } = useLocation()
  const { setMobileNavOpen, unreadCount, selectedDateRange, setSelectedDateRange } = useApp()
  const [panel, setPanel] = useState<Panel>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const containerRef = useClickOutside<HTMLDivElement>(() => setPanel(null), panel !== null)

  const activeItem =
    NAV_ITEMS.find((item) => pathname.startsWith(item.path)) ??
    NAV_ITEMS.find((item) => item.key === 'command-center')!
  const groupLabel = NAV_GROUPS.find((group) => group.key === activeItem.group)?.label ?? 'Overview'
  const isOverview = activeItem.group === 'overview'

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    setPanel(null)
  }, [pathname])

  return (
    <>
      <header className="sticky top-0 z-[9999] flex h-16 shrink-0 items-center gap-2 border-b border-line bg-white/95 px-3 backdrop-blur sm:gap-3 sm:px-5">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-[11px] text-ink-faint sm:flex">
            <Link to="/admin/command-center" className="transition-colors hover:text-ink-muted">
              Home
            </Link>
            {!isOverview ? (
              <>
                <ChevronRight size={11} aria-hidden />
                <span>{groupLabel}</span>
              </>
            ) : null}
            <ChevronRight size={11} aria-hidden />
            <span className="font-medium text-ink-muted" aria-current="page">
              {activeItem.label}
            </span>
          </nav>
          <h1 className="truncate text-[15px] font-semibold leading-5 text-ink">
            {activeItem.label}
          </h1>
        </div>

        <div ref={containerRef} className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ConstituencySelector className="hidden md:block" />
          <div className="hidden xl:block">
            <DataModeSelector />
          </div>
          <div className="hidden xl:block">
            <DateRangeSelector
              value={selectedDateRange}
              onChange={(range: DateRangeValue) => setSelectedDateRange(range)}
              width="w-[142px]"
            />
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open global search"
            className="hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-line bg-[#F8FAFC] px-2.5 text-xs text-ink-faint transition-colors hover:border-[#CFD8E4] hover:text-ink-muted sm:flex"
          >
            <Search size={14} />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden shrink-0 rounded border border-line bg-white px-1 py-0.5 text-[10px] font-medium text-ink-muted lg:inline">
              Ctrl K
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="rounded-md p-2 text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink sm:hidden"
          >
            <Search size={18} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setPanel(panel === 'notifications' ? null : 'notifications')}
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
              aria-expanded={panel === 'notifications'}
              className="relative rounded-md p-2 text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink"
            >
              <Bell size={18} />
              {unreadCount > 0 ? (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>
            {panel === 'notifications' ? (
              <div className="absolute right-0 top-full z-50 mt-2">
                <NotificationPanel onClose={() => setPanel(null)} />
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setPanel(panel === 'help' ? null : 'help')}
            aria-label="Help"
            aria-expanded={panel === 'help'}
            className="hidden rounded-md p-2 text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink sm:block"
          >
            <CircleHelp size={18} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setPanel(panel === 'user' ? null : 'user')}
              aria-label="User menu"
              aria-expanded={panel === 'user'}
              className={cn(
                'flex items-center gap-2 rounded-md border border-transparent p-1 pr-1.5 transition-colors hover:bg-[#F1F5F9]',
                panel === 'user' && 'border-line bg-[#F4F7FA]',
              )}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-2xs font-semibold text-white">
                IA
              </span>
              <span className="hidden text-left leading-4 lg:block">
                <span className="block text-xs font-medium text-ink">Intelligence Analyst</span>
                <span className="block text-[10px] text-ink-faint">Platform Administrator</span>
              </span>
            </button>
            {panel === 'user' ? (
              <div className="absolute right-0 top-full z-50 mt-2">
                <UserMenu
                  onClose={() => setPanel(null)}
                  onShowHelp={() => setPanel('help')}
                />
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <HelpDialog open={panel === 'help'} onClose={() => setPanel(null)} />
    </>
  )
}

/** Small helper used by the mobile drawer close control. */
export function CloseDrawerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close navigation menu"
      className="rounded-md p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
    >
      <X size={18} />
    </button>
  )
}
