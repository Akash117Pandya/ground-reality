import { useEffect, useMemo, useRef, useState } from 'react'
import { Building2, Check, ChevronDown, ChevronRight, MapPin, Search, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/utils/cn'

interface DistrictNode {
  name: string
  constituencies: { id: string; name: string }[]
}

interface StateNode {
  name: string
  districts: DistrictNode[]
}

/**
 * Global State → District → Constituency selector.
 * Empty selection means "All Constituencies".
 */
export function ConstituencySelector({ className }: { className?: string }) {
  const { constituencies, selectedConstituency, selectedConstituencyId, setSelectedConstituencyId } =
    useApp()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [expandedState, setExpandedState] = useState<string | null>(null)
  const [expandedDistrict, setExpandedDistrict] = useState<string | null>(null)
  const containerRef = useClickOutside<HTMLDivElement>(() => setOpen(false), open)
  const inputRef = useRef<HTMLInputElement>(null)

  const tree = useMemo<StateNode[]>(() => {
    const states = new Map<string, Map<string, DistrictNode['constituencies']>>()
    for (const item of constituencies) {
      if (!states.has(item.state)) states.set(item.state, new Map())
      const districts = states.get(item.state)!
      if (!districts.has(item.district)) districts.set(item.district, [])
      districts.get(item.district)!.push({
        id: item.constituency_id,
        name: item.constituency_name,
      })
    }
    return Array.from(states.entries()).map(([name, districts]) => ({
      name,
      districts: Array.from(districts.entries()).map(([districtName, items]) => ({
        name: districtName,
        constituencies: items.sort((a, b) => a.name.localeCompare(b.name)),
      })),
    }))
  }, [constituencies])

  const term = query.trim().toLowerCase()

  const filteredTree = useMemo<StateNode[]>(() => {
    if (!term) return tree
    return tree
      .map((state) => {
        const districts = state.districts
          .map((district) => ({
            ...district,
            constituencies: district.constituencies.filter((item) => {
              const haystack =
                `${item.name} ${district.name} ${state.name}`.toLowerCase()
              return haystack.includes(term)
            }),
          }))
          .filter(
            (district) =>
              district.constituencies.length > 0 ||
              district.name.toLowerCase().includes(term),
          )
        return { ...state, districts }
      })
      .filter(
        (state) =>
          state.districts.length > 0 || state.name.toLowerCase().includes(term),
      )
  }, [term, tree])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => window.clearTimeout(timer)
  }, [open])

  const openMenu = () => {
    setQuery('')
    setExpandedState(selectedConstituency?.state ?? tree[0]?.name ?? null)
    setExpandedDistrict(selectedConstituency?.district ?? null)
    setOpen((previous) => !previous)
  }

  const choose = (id: string) => {
    setSelectedConstituencyId(id)
    setOpen(false)
    setQuery('')
  }

  const label = selectedConstituency ? selectedConstituency.constituency_name : 'All Constituencies'

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div className="flex items-center">
        <button
          type="button"
          onClick={openMenu}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Constituency scope: ${label}`}
          className={cn(
            'flex h-9 min-w-0 items-center gap-2 rounded-md border border-line bg-white pl-2.5 text-left text-xs transition-colors hover:border-[#CFD8E4] focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15',
            selectedConstituency ? 'pr-7' : 'pr-2.5',
            open && 'border-accent/60 ring-2 ring-accent/15',
          )}
        >
          <MapPin size={14} className="shrink-0 text-accent" />
          <span className="min-w-0">
            <span className="block max-w-[150px] truncate font-medium leading-4 text-ink">
              {label}
            </span>
            <span className="block max-w-[150px] truncate text-[10px] leading-3 text-ink-faint">
              {selectedConstituency
                ? `${selectedConstituency.district} district`
                : 'Nandipur · all areas'}
            </span>
          </span>
          <ChevronDown
            size={13}
            className={cn('shrink-0 text-ink-faint transition-transform', open && 'rotate-180')}
            aria-hidden
          />
        </button>
        {selectedConstituency ? (
          <button
            type="button"
            onClick={() => setSelectedConstituencyId('')}
            aria-label="Clear constituency selection"
            className="-ml-6 mr-1 rounded p-0.5 text-ink-faint transition-colors hover:bg-[#F1F5F9] hover:text-ink"
          >
            <X size={12} />
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          role="dialog"
          aria-label="Select constituency"
          className="absolute right-0 z-50 mt-1.5 w-[330px] max-w-[calc(100vw-24px)] animate-pop-in overflow-hidden rounded-lg border border-line bg-white shadow-drawer"
        >
          <div className="border-b border-line p-2">
            <div className="flex items-center gap-2 rounded-md border border-line bg-[#F8FAFC] px-2">
              <Search size={13} className="shrink-0 text-ink-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setOpen(false)
                  if (event.key === 'Enter') {
                    const first = filteredTree[0]?.districts[0]?.constituencies[0]
                    if (first) choose(first.id)
                  }
                }}
                placeholder="Search state, district or constituency"
                aria-label="Search constituencies"
                className="h-8 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear constituency search"
                  className="shrink-0 rounded p-0.5 text-ink-faint hover:text-ink"
                >
                  <X size={12} />
                </button>
              ) : null}
            </div>
          </div>

          <div className="max-h-[320px] overflow-y-auto p-1.5 scrollbar-thin">
            <button
              type="button"
              onClick={() => choose('')}
              className={cn(
                'flex w-full items-center gap-2 rounded px-2.5 py-2 text-left transition-colors hover:bg-[#F4F7FA]',
                !selectedConstituencyId && 'bg-[#F2F7F7]',
              )}
            >
              <MapPin size={14} className="shrink-0 text-ink-muted" />
              <span className="flex-1 text-sm font-medium text-ink">All Constituencies</span>
              {!selectedConstituencyId ? <Check size={14} className="text-accent" /> : null}
            </button>
            <div className="my-1 h-px bg-line" />

            {filteredTree.length === 0 ? (
              <div className="px-2.5 py-6 text-center">
                <p className="text-xs font-medium text-ink">No matching place</p>
                <p className="mt-0.5 text-2xs text-ink-muted">Try a district or constituency name.</p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="mt-2 rounded border border-line px-2 py-1 text-2xs font-medium text-ink hover:bg-[#F4F7FA]"
                >
                  Clear search
                </button>
              </div>
            ) : (
              filteredTree.map((state) => {
                const stateOpen = Boolean(term) || expandedState === state.name
                return (
                  <div key={state.name}>
                    <button
                      type="button"
                      onClick={() => setExpandedState(stateOpen && !term ? null : state.name)}
                      aria-expanded={stateOpen}
                      className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-2xs font-semibold uppercase tracking-[0.08em] text-ink-muted transition-colors hover:bg-[#F8FAFC]"
                    >
                      <ChevronRight
                        size={12}
                        className={cn('shrink-0 transition-transform', stateOpen && 'rotate-90')}
                      />
                      <Building2 size={12} className="shrink-0" />
                      <span className="flex-1 truncate">{state.name}</span>
                    </button>

                    {stateOpen
                      ? state.districts.map((district) => {
                          const districtOpen =
                            Boolean(term) || (expandedState === state.name && expandedDistrict === district.name)
                          return (
                            <div key={district.name} className="ml-3 border-l border-line pl-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setExpandedState(state.name)
                                  setExpandedDistrict(districtOpen && !term ? null : district.name)
                                }}
                                aria-expanded={districtOpen}
                                className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left text-xs text-ink-muted transition-colors hover:bg-[#F8FAFC] hover:text-ink"
                              >
                                <ChevronRight
                                  size={11}
                                  className={cn('shrink-0 transition-transform', districtOpen && 'rotate-90')}
                                />
                                <span className="flex-1 truncate">{district.name} district</span>
                                <span className="shrink-0 text-[10px] text-ink-faint">
                                  {district.constituencies.length}
                                </span>
                              </button>

                              {districtOpen
                                ? district.constituencies.map((item) => {
                                    const isSelected = selectedConstituencyId === item.id
                                    return (
                                      <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => choose(item.id)}
                                        className={cn(
                                          'flex w-full items-center gap-2 rounded px-2 py-1.5 pl-5 text-left text-xs transition-colors',
                                          isSelected
                                            ? 'bg-[#F2F7F7] font-medium text-ink'
                                            : 'text-ink hover:bg-[#F4F7FA]',
                                        )}
                                      >
                                        <MapPin
                                          size={12}
                                          className={cn(
                                            'shrink-0',
                                            isSelected ? 'text-accent' : 'text-ink-faint',
                                          )}
                                        />
                                        <span className="flex-1 truncate">{item.name}</span>
                                        {isSelected ? (
                                          <Check size={13} className="shrink-0 text-accent" />
                                        ) : null}
                                      </button>
                                    )
                                  })
                                : null}
                            </div>
                          )
                        })
                      : null}
                  </div>
                )
              })
            )}
          </div>

          <div className="border-t border-line bg-[#FBFCFE] px-3 py-2 text-[10px] text-ink-faint">
            Selection applies to every module and is saved on this device.
          </div>
        </div>
      ) : null}
    </div>
  )
}
