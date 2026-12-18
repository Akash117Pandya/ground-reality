import { useMemo, useRef, useState } from 'react'
import { ArrowDown, CornerDownLeft, MapPin, Search, TriangleAlert, X } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/utils/cn'
import { searchGeography, type GeoSearchResult } from '@/utils/geoAnalytics'

/** Search across states, districts, wards, localities and issue ids. */
export function GeoSearch({ onPick }: { onPick: (result: GeoSearchResult) => void }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useClickOutside<HTMLDivElement>(() => setOpen(false), open)

  const results = useMemo(() => searchGeography(query), [query])

  const select = (result: GeoSearchResult) => {
    onPick(result)
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-full sm:w-[300px]">
      <div className="flex h-9 items-center gap-2 rounded-md border border-line bg-[#F8FAFC] px-2.5 focus-within:border-accent/60 focus-within:bg-white focus-within:ring-2 focus-within:ring-accent/15">
        <Search size={14} className="shrink-0 text-ink-faint" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActiveIndex(0)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setOpen(true)
              setActiveIndex((index) => Math.min(results.length - 1, index + 1))
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActiveIndex((index) => Math.max(0, index - 1))
            } else if (event.key === 'Enter' && results[activeIndex]) {
              event.preventDefault()
              select(results[activeIndex])
            } else if (event.key === 'Escape') {
              setOpen(false)
            }
          }}
          placeholder="Search location or issue ID"
          aria-label="Search locations or issue IDs"
          role="combobox"
          aria-expanded={open}
          aria-controls="geo-search-results"
          className="h-full w-full min-w-0 bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setActiveIndex(0)
              inputRef.current?.focus()
            }}
            aria-label="Clear location search"
            className="shrink-0 rounded p-0.5 text-ink-faint hover:text-ink"
          >
            <X size={12} />
          </button>
        ) : null}
      </div>

      {open && query.trim() ? (
        <div
          id="geo-search-results"
          className="absolute right-0 z-[900] mt-1.5 w-[min(360px,calc(100vw-24px))] animate-pop-in overflow-hidden rounded-lg border border-line bg-white shadow-drawer"
        >
          <div className="max-h-[320px] overflow-y-auto p-1.5 scrollbar-thin">
            {results.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <p className="text-xs font-medium text-ink">No matching place or issue</p>
                <p className="mt-0.5 text-2xs text-ink-muted">
                  Search a state, district, ward, locality or issue ID.
                </p>
              </div>
            ) : (
              results.map((result, index) => (
                <button
                  key={`${result.kind}-${result.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(result)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors',
                    index === activeIndex ? 'bg-[#F2F7F7]' : 'hover:bg-[#F8FAFC]',
                  )}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-line bg-white text-ink-muted">
                    {result.kind === 'issue' ? (
                      <TriangleAlert size={12} />
                    ) : (
                      <MapPin size={12} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-ink">
                      {result.title}
                    </span>
                    <span className="block truncate text-[10px] text-ink-muted">
                      {result.subtitle}
                    </span>
                  </span>
                  {index === activeIndex ? (
                    <CornerDownLeft size={12} className="shrink-0 text-ink-faint" />
                  ) : (
                    <span className="shrink-0 rounded bg-[#F1F5F9] px-1 py-0.5 text-[9px] uppercase text-ink-faint">
                      {result.kind}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
          <p className="flex items-center gap-1 border-t border-line bg-[#FBFCFE] px-3 py-1.5 text-[10px] text-ink-faint">
            <ArrowDown size={10} /> Choose a result to update the map and analytics
          </p>
        </div>
      ) : null}
    </div>
  )
}
