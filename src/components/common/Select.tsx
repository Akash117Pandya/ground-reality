import { Check, ChevronDown } from 'lucide-react'
import { useCallback, useId, useRef, useState } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/utils/cn'

export interface SelectOption {
  value: string
  label: string
  description?: string
}

export function Select({
  value,
  options,
  onChange,
  placeholder = 'Select…',
  label,
  className,
  menuClassName,
  size = 'md',
  disabled = false,
}: {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  className?: string
  menuClassName?: string
  size?: 'sm' | 'md'
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((option) => option.value === value)),
  )
  const containerRef = useClickOutside<HTMLDivElement>(() => setOpen(false), open)
  const listId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  const selected = options.find((option) => option.value === value)

  const commit = useCallback(
    (index: number) => {
      const option = options[index]
      if (!option) return
      onChange(option.value)
      setOpen(false)
      buttonRef.current?.focus()
    },
    [onChange, options],
  )

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {label ? (
        <span className="mb-1 block text-2xs font-medium uppercase tracking-wide text-ink-faint">
          {label}
        </span>
      ) : null}
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)))
          setOpen((previous) => !previous)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex((index) => Math.min(options.length - 1, index + 1))
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex((index) => Math.max(0, index - 1))
          } else if (event.key === 'Enter' && open) {
            event.preventDefault()
            commit(activeIndex)
          } else if (event.key === 'Escape') {
            setOpen(false)
          }
        }}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-md border border-line bg-white px-2.5 text-left text-sm transition-colors hover:border-[#CFD8E4] focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60',
          size === 'sm' ? 'h-8' : 'h-9',
        )}
      >
        <span className={cn('truncate', selected ? 'text-ink' : 'text-ink-faint')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={14}
          className={cn('shrink-0 text-ink-faint transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="listbox"
          id={listId}
          aria-label={label ?? placeholder}
          className={cn(
            'absolute left-0 right-0 z-40 mt-1 max-h-72 animate-pop-in overflow-auto rounded-md border border-line bg-white p-1 shadow-drawer scrollbar-thin',
            menuClassName,
          )}
        >
          {options.length === 0 ? (
            <p className="px-2.5 py-3 text-xs text-ink-muted">No options available.</p>
          ) : (
            options.map((option, index) => {
              const isSelected = option.value === value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => {
                    // Commit before any outside-click handler can unmount the menu.
                    event.preventDefault()
                    commit(index)
                  }}
                  onClick={() => commit(index)}
                  className={cn(
                    'flex w-full items-start justify-between gap-2 rounded px-2.5 py-2 text-left transition-colors',
                    index === activeIndex ? 'bg-[#F2F7F7]' : 'bg-transparent',
                    isSelected && 'text-accent-dark',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">{option.label}</span>
                    {option.description ? (
                      <span className="mt-0.5 block truncate text-2xs text-ink-muted">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                  {isSelected ? <Check size={14} className="mt-1 shrink-0 text-accent" /> : null}
                </button>
              )
            })
          )}
        </div>
      ) : null}
    </div>
  )
}
