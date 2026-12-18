import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/** Lightweight hover/focus tooltip. Uses a native title fallback for screen readers. */
export function Tooltip({
  label,
  children,
  side = 'top',
  className,
}: {
  label: string
  children: ReactNode
  side?: 'top' | 'bottom'
  className?: string
}) {
  return (
    <span className={cn('group/tt relative inline-flex', className)}>
      <span aria-describedby={undefined} title={label}>
        {children}
      </span>
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute left-1/2 z-50 w-max max-w-[220px] -translate-x-1/2 rounded-md bg-navy px-2 py-1 text-2xs font-medium leading-4 text-white opacity-0 shadow-raised transition-opacity duration-150 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100',
          side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
        )}
      >
        {label}
      </span>
    </span>
  )
}
