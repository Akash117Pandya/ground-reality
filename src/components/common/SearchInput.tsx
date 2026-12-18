import { Search, X } from 'lucide-react'
import { cn } from '@/utils/cn'

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  className,
  onClear,
  size = 'md',
  ariaLabel,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  onClear?: () => void
  size?: 'sm' | 'md'
  ariaLabel?: string
}) {
  return (
    <div
      className={cn(
        'group flex items-center gap-2 rounded-md border border-line bg-white px-2.5 transition-colors focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/15',
        size === 'sm' ? 'h-8' : 'h-9',
        className,
      )}
    >
      <Search size={15} className="shrink-0 text-ink-faint" aria-hidden />
      <input
        type="search"
        value={value}
        aria-label={ariaLabel ?? placeholder}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-full w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint [&::-webkit-search-cancel-button]:hidden"
      />
      {value.length > 0 ? (
        <button
          type="button"
          onClick={() => {
            onChange('')
            onClear?.()
          }}
          aria-label="Clear search"
          className="rounded p-0.5 text-ink-faint transition-colors hover:bg-[#F1F5F9] hover:text-ink"
        >
          <X size={13} />
        </button>
      ) : null}
    </div>
  )
}
