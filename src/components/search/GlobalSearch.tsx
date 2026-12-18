import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/utils/cn'
import { Icon } from '@/components/common/Icon'
import { QUICK_RESULTS, searchAll, type SearchResult } from '@/utils/globalSearch'

/**
 * Global search over modules, constituencies, issue categories, issues, news,
 * complaints and locations. Keyboard first: Ctrl/Cmd + K, arrows, Enter, Esc.
 */
export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { setSelectedConstituencyId } = useApp()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const results = useMemo<SearchResult[]>(
    () => (query.trim() ? searchAll(query) : QUICK_RESULTS),
    [query],
  )

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    const active = listRef.current?.querySelector<HTMLElement>('[data-active="true"]')
    active?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open, results])

  if (!open) return null

  const select = (index: number) => {
    const result = results[index]
    if (!result) return
    if (result.constituencyId) setSelectedConstituencyId(result.constituencyId)
    navigate(result.path)
    onClose()
  }

  const term = query.trim()

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[8vh] sm:pt-[10vh]">
      <div
        className="fixed inset-0 animate-fade-in bg-navy/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global search"
        className="relative flex max-h-[80vh] w-full max-w-2xl animate-pop-in flex-col overflow-hidden rounded-xl border border-line bg-white shadow-drawer"
      >
        <div className="flex shrink-0 items-center gap-2.5 border-b border-line px-4">
          <Search size={16} className="shrink-0 text-ink-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setActiveIndex((index) => Math.min(results.length - 1, index + 1))
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActiveIndex((index) => Math.max(0, index - 1))
              } else if (event.key === 'Enter') {
                event.preventDefault()
                select(activeIndex)
              }
            }}
            placeholder="Search constituencies, issues, news, complaints, locations…"
            aria-label="Search all data"
            className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setActiveIndex(0)
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="shrink-0 rounded p-1 text-ink-faint transition-colors hover:bg-[#F1F5F9] hover:text-ink"
            >
              <X size={14} />
            </button>
          ) : null}
          <kbd className="hidden shrink-0 rounded border border-line bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-ink-muted sm:block">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-1.5 scrollbar-thin">
          {!term ? (
            <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
              Quick links
            </p>
          ) : null}

          {term && results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF2F7] text-ink-muted">
                <Search size={18} />
              </span>
              <p className="text-sm font-semibold text-ink">No results for “{query}”</p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                Search checks constituencies, issue categories, issue titles, news headlines,
                complaint text and locations.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setActiveIndex(0)
                  inputRef.current?.focus()
                }}
                className="mt-3 rounded-md border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-[#F4F7FA]"
              >
                Clear search
              </button>
            </div>
          ) : (
            results.map((result, index) => {
              const showGroup = index === 0 || results[index - 1]?.group !== result.group
              return (
                <div key={result.id}>
                  {showGroup ? (
                    <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                      {result.group}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    data-active={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => select(index)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors',
                      index === activeIndex ? 'bg-[#F2F7F7]' : 'hover:bg-[#F8FAFC]',
                    )}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-white text-ink-muted">
                      <Icon name={result.icon} size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {result.title}
                      </span>
                      <span className="block truncate text-2xs text-ink-muted">
                        {result.subtitle}
                      </span>
                    </span>
                    {index === activeIndex ? (
                      <CornerDownLeft size={13} className="shrink-0 text-ink-faint" />
                    ) : null}
                  </button>
                </div>
              )
            })
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line bg-[#FBFCFE] px-3 py-2 text-[10px] text-ink-faint">
          <span>
            {term
              ? `${results.length} result${results.length === 1 ? '' : 's'} · synthetic dataset`
              : 'Search 15 modules and the central synthetic dataset'}
          </span>
          <span>↑ ↓ to move · Enter to open</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
