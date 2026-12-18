import { Link, NavLink } from 'react-router-dom'
import { ArrowLeft, ChevronsLeft, ChevronsRight, Radar, Settings } from 'lucide-react'
import { APP_NAME, APP_SUBTITLE, NAV_GROUPS, NAV_ITEMS } from '@/constants/navigation'
import { useApp } from '@/context/AppContext'
import { cn } from '@/utils/cn'
import { Icon } from '@/components/common/Icon'
import { Tooltip } from '@/components/common/Tooltip'

function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', compact && 'justify-center')}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#142238] ring-1 ring-inset ring-white/10">
        <Radar size={20} color="#0F766E" aria-hidden />
      </span>
      {!compact ? (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold leading-5 text-white">
            {APP_NAME}
          </span>
          <span className="block truncate text-[9px] font-medium uppercase tracking-[0.1em] text-[#C8D3E2]">
            {APP_SUBTITLE}
          </span>
        </span>
      ) : null}
    </div>
  )
}

export function Sidebar({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  variant = 'desktop',
}: {
  collapsed?: boolean
  onToggleCollapse?: () => void
  onNavigate?: () => void
  variant?: 'desktop' | 'mobile'
}) {
  const { dataMode } = useApp()
  const isCollapsed = variant === 'desktop' && collapsed
  const environmentLabel =
    dataMode === 'real'
      ? 'Real-world research environment'
      : dataMode === 'combined'
        ? 'Combined environment · labels shown'
        : 'Demonstration environment · simulated data'

  return (
    <div className="flex h-full w-full flex-col bg-navy">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-white/[0.07]',
          isCollapsed ? 'justify-center px-3' : 'justify-between px-4',
        )}
      >
        <NavLink to="/admin/command-center" onClick={onNavigate} className="focus-ring rounded-md">
          <LogoMark compact={isCollapsed} />
        </NavLink>
        {!isCollapsed && variant === 'desktop' ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-md p-1.5 text-[#C8D3E2] transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronsLeft size={16} />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Primary"
        className={cn(
          'flex-1 overflow-y-auto overflow-x-hidden py-3 scrollbar-thin',
          isCollapsed ? 'px-2' : 'px-3',
        )}
      >
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group.key)
          return (
            <div key={group.key} className="mb-4 last:mb-0">
              {isCollapsed ? (
                <div className="mx-auto mb-2 h-px w-6 bg-white/10" aria-hidden />
              ) : (
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const link = (
                    <NavLink
                      to={item.path}
                      onClick={onNavigate}
                      aria-label={item.label}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex items-center rounded-md py-2 text-sm transition-colors duration-150',
                          isCollapsed ? 'justify-center px-0' : 'gap-2.5 pl-2.5 pr-2',
                          isActive
                            ? 'bg-white/[0.08] font-medium text-white'
                            : 'text-[#C8D3E2] hover:bg-white/[0.05] hover:text-white',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={cn(
                              'absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r bg-accent transition-opacity',
                              isActive ? 'opacity-100' : 'opacity-0',
                            )}
                            aria-hidden
                          />
                          <Icon
                            name={item.icon}
                            size={17}
                            className={cn(
                              'shrink-0 transition-colors',
                              isActive ? 'text-accent' : 'text-[#94A3B8] group-hover:text-[#C8D3E2]',
                            )}
                          />
                          {!isCollapsed ? (
                            <span className="truncate">{item.label}</span>
                          ) : null}
                          {!isCollapsed && !item.inScope ? (
                            <span
                              className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-white/25"
                              aria-label="Planned module"
                              title="Planned module"
                            />
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  )

                  return (
                    <li key={item.key}>
                      {isCollapsed ? (
                        <Tooltip label={item.label} side="top" className="w-full">
                          {link}
                        </Tooltip>
                      ) : (
                        link
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] p-3">
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <Tooltip label="Intelligence Analyst · Platform Administrator" side="top">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-soft text-2xs font-semibold text-white ring-1 ring-inset ring-white/10">
                IA
              </span>
            </Tooltip>
            <Tooltip label="Settings" side="top">
              <NavLink
                to="/admin/settings"
                onClick={onNavigate}
                aria-label="Settings"
                className="rounded p-2 text-[#C8D3E2] transition-colors hover:bg-white/10 hover:text-white"
              >
                <Settings size={15} />
              </NavLink>
            </Tooltip>
            <Tooltip label="Citizen portal" side="top">
              <Link
                to="/"
                aria-label="Return to the citizen portal"
                className="rounded p-2 text-[#C8D3E2] transition-colors hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft size={15} />
              </Link>
            </Tooltip>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="rounded-md p-2 text-[#C8D3E2] transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-2 flex items-center gap-2.5 rounded-md px-1.5 py-1.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-soft text-2xs font-semibold text-white ring-1 ring-inset ring-white/10">
                IA
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-white">
                  Intelligence Analyst
                </span>
                <span className="block truncate text-[10px] text-[#C8D3E2]">
                  Platform Administrator
                </span>
              </span>
              <Tooltip label="Settings" side="top">
                <NavLink
                  to="/admin/settings"
                  onClick={onNavigate}
                  aria-label="Settings"
                  className="rounded p-1.5 text-[#C8D3E2] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Settings size={15} />
                  <span className="sr-only">Settings</span>
                </NavLink>
              </Tooltip>
            </div>
            <Link
              to="/"
              className="mb-2 flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-2xs text-[#C8D3E2] transition-colors hover:bg-white/5 hover:text-white"
            >
              <ArrowLeft size={13} /> Back to Citizen Portal
            </Link>
            <p className="flex items-center gap-1.5 px-1.5 text-[10px] text-[#94A3B8]">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  dataMode === 'synthetic' ? 'bg-warning' : 'bg-accent',
                )}
                aria-hidden
              />
              {environmentLabel}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
