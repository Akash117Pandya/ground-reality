import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { CheckCircle2, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { NAV_ITEMS } from '@/constants/navigation'
import { loadSettings } from '@/utils/settings'
import { cn } from '@/utils/cn'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export function MainLayout() {
  const { sidebarCollapsed, toggleSidebar, mobileNavOpen, setMobileNavOpen, dataMode } = useApp()
  const { pathname, state } = useLocation()
  const [signedInNotice, setSignedInNotice] = useState(Boolean((state as { signedIn?: boolean } | null)?.signedIn))

  useEffect(() => {
    const active = NAV_ITEMS.find((item) => pathname.startsWith(item.path))
    document.title = active
      ? `${active.label} | Ground Reality`
      : 'Admin Dashboard | Ground Reality'
  }, [pathname])

  useEffect(() => {
    const settings = loadSettings()
    document.documentElement.dataset.theme = settings.appearance.theme
    document.documentElement.dataset.density = settings.appearance.layoutDensity
    document.documentElement.style.setProperty('--table-density', settings.appearance.layoutDensity === 'compact' ? '6px' : '10px')
  }, [])

  useEffect(() => {
    if (!mobileNavOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
    }
  }, [mobileNavOpen, setMobileNavOpen])

  return (
    <div className="flex min-h-screen w-full bg-workspace">
      <ScrollToTop />

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 transition-[width] duration-200 ease-out lg:block',
          sidebarCollapsed ? 'w-[76px]' : 'w-[258px]',
        )}
      >
        <div
          className={cn(
            'fixed inset-y-0 left-0 z-40 border-r border-navy-line transition-[width] duration-200 ease-out',
            sidebarCollapsed ? 'w-[76px]' : 'w-[258px]',
          )}
        >
          <div className="h-full">
            <Sidebar
              collapsed={sidebarCollapsed}
              onToggleCollapse={toggleSidebar}
              variant="desktop"
            />
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          mobileNavOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!mobileNavOpen}
      >
        <div
          className={cn(
            'absolute inset-0 bg-navy/50 transition-opacity duration-200',
            mobileNavOpen ? 'opacity-100' : 'opacity-0',
          )}
          onClick={() => setMobileNavOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          className={cn(
            'absolute inset-y-0 left-0 w-[272px] max-w-[86vw] shadow-drawer transition-transform duration-200 ease-out',
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            className="absolute right-3 top-4 z-10 rounded-md p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
          <Sidebar onNavigate={() => setMobileNavOpen(false)} variant="mobile" />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div
          className={cn(
            'fixed top-0 right-0 z-[9999] transition-[left] duration-200 ease-out',
            sidebarCollapsed ? 'left-0 lg:left-[76px]' : 'left-0 lg:left-[258px]',
          )}
        >
          <Topbar />
        </div>
        <main className="flex-1 pt-16">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            {signedInNotice ? (
              <div
                role="status"
                className="mb-4 flex items-start justify-between gap-3 rounded-md border border-success/30 bg-success-soft px-3 py-2.5 text-xs text-success"
              >
                <span className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                  Signed in successfully. You are in the administrative intelligence dashboard.
                </span>
                <button
                  type="button"
                  onClick={() => setSignedInNotice(false)}
                  aria-label="Dismiss sign-in message"
                  className="rounded p-0.5 hover:bg-white/60"
                >
                  <X size={13} />
                </button>
              </div>
            ) : null}
            <div key={pathname} className="animate-fade-up">
              <Outlet />
            </div>
          </div>
        </main>
        <footer className="border-t border-line bg-white/70 px-4 py-3 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 text-2xs text-ink-faint">
            <span>
              Ground Reality ·{' '}
              {dataMode === 'synthetic'
                ? 'Synthetic demonstration records, clearly marked.'
                : dataMode === 'real'
                  ? 'Real-world research records with source links.'
                  : 'Combined view · synthetic and real-world records are labelled separately.'}
            </span>
            <span>Frontend foundation · API not connected</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
