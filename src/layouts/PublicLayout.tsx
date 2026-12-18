import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  FilePlus2,
  House,
  LocateFixed,
  MapPinned,
  Menu,
  Radar,
  ShieldCheck,
  X,
} from 'lucide-react'
import { APP_NAME, APP_SUBTITLE, APP_TAGLINE } from '@/constants/navigation'
import { cn } from '@/utils/cn'
import TricolourBanner from '@/components/public/TricolourBanner'

const PUBLIC_LINKS = [
  { label: 'Home', to: '/', icon: House },
  { label: 'Report a Problem', to: '/report-problem', icon: FilePlus2 },
  { label: 'Existing Problems', to: '/existing-problems', icon: MapPinned },
  { label: 'Track My Report', to: '/track-report', icon: LocateFixed },
]

const TITLES: Record<string, string> = {
  '/': "Ground Reality | See what's happening in your neighbourhood.",
  '/report-problem': "Ground Reality | See what's happening in your neighbourhood.",
  '/existing-problems': "Ground Reality | See what's happening in your neighbourhood.",
  '/track-report': "Ground Reality | See what's happening in your neighbourhood.",
}

function PublicLogo() {
  return (
    <Link to="/" className="focus-ring flex items-center gap-2.5 rounded-md">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#142238] ring-1 ring-inset ring-white/15">
        <Radar size={18} color="#0F766E" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-5 text-white">{APP_NAME}</span>
        <span className="block truncate text-[10px] font-medium uppercase tracking-[0.08em] text-white/70">
          {APP_SUBTITLE}
        </span>
      </span>
    </Link>
  )
}

export function PublicLayout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setMenuOpen(false)
    const exact = TITLES[pathname]
    if (exact) document.title = exact
  }, [pathname])

  const isHome = pathname === '/'

  return (
    <div className="flex min-h-screen flex-col bg-workspace">
      <header className="navbar border-b border-white/10 bg-navy/95 backdrop-blur supports-[backdrop-filter]:bg-navy/80">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <PublicLogo />

          <nav aria-label="Citizen portal" className="hidden items-center gap-1 md:flex">
            {PUBLIC_LINKS.map((link) => {
              const Icon = link.icon
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'relative inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors duration-200',
                      isActive
                        ? 'bg-white/10 font-medium text-white'
                        : 'text-white/70 hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={16} className={isActive ? 'text-accent' : 'text-white/60'} aria-hidden />
                      <span>{link.label}</span>
                      {isActive ? (
                        <span className="absolute inset-x-2 -bottom-2 h-0.5 rounded-full bg-accent" aria-hidden />
                      ) : null}
                    </>
                  )}
                </NavLink>
              )
            })}
            <Link
              to="/admin/login"
              className="ml-2 inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-medium text-white transition-colors hover:border-accent/60 hover:text-accent"
            >
              <ShieldCheck size={15} aria-hidden /> Admin Access
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="rounded-md p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white md:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-white/10 bg-navy px-4 pb-4 pt-2 md:hidden">
            <nav aria-label="Citizen portal mobile" className="flex flex-col gap-1">
              {PUBLIC_LINKS.map((link) => {
                const Icon = link.icon
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors',
                        isActive
                          ? 'bg-white/10 font-medium text-white'
                          : 'text-white/70 hover:bg-white/5 hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={16} className={isActive ? 'text-accent' : 'text-white/60'} aria-hidden />
                        {link.label}
                      </>
                    )}
                  </NavLink>
                )
              })}
              <Link
                to="/admin/login"
                className="mt-1 inline-flex items-center gap-3 rounded-md border border-white/20 px-3 py-2.5 text-sm font-medium text-white"
              >
                <ShieldCheck size={16} aria-hidden /> Admin Access
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <div className="app-main flex flex-1 flex-col">
        {isHome ? <TricolourBanner /> : null}

        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            <Outlet />
          </div>
        </main>

        <div className="h-1 bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />
        <footer className="w-full bg-[#142238] text-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E314B] ring-1 ring-inset ring-white/15">
                  <Radar size={20} color="#14B8A6" aria-hidden />
                </span>
                <span className="text-base font-semibold leading-5 text-white">{APP_NAME}</span>
              </div>
              <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <Link to="/" className="text-[#AAB8CA] transition-colors hover:text-white">Home</Link>
                <Link to="/report-problem" className="text-[#AAB8CA] transition-colors hover:text-white">Report an Issue</Link>
                <Link to="/existing-problems" className="text-[#AAB8CA] transition-colors hover:text-white">Explore Public Issues</Link>
                <Link to="/track-report" className="text-[#AAB8CA] transition-colors hover:text-white">Track a Report</Link>
                <Link to="/admin/login" className="text-[#AAB8CA] transition-colors hover:text-white">Admin Access</Link>
              </nav>
            </div>
            <div className="mt-4 space-y-1">
              <p className="text-sm text-[#AAB8CA]">{APP_TAGLINE}</p>
              <p className="text-sm text-[#AAB8CA]">A civic intelligence platform exploring public issues across India.</p>
            </div>
            <div className="my-6 h-px w-full bg-[#1E314B]" />
            <div className="flex flex-col gap-2 text-xs text-[#AAB8CA] sm:flex-row sm:items-center sm:justify-between">
              <p>Independent demonstration project · No live government or municipal integration.</p>
              <p>© 2026 Ground Reality. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}