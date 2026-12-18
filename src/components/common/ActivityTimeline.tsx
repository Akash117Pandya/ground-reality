import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface TimelineItem {
  id: string
  title: string
  description?: string
  timestamp: string
  icon?: ReactNode
  tone?: 'accent' | 'info' | 'warning' | 'danger' | 'neutral'
}

const dotTone: Record<NonNullable<TimelineItem['tone']>, string> = {
  accent: 'bg-accent/15 text-accent-dark',
  info: 'bg-info-soft text-[#2F64A8]',
  warning: 'bg-[#FEF3C7] text-[#A97220]',
  danger: 'bg-[#FEE2E2] text-[#B23C39]',
  neutral: 'bg-[#F1F5F9] text-ink-muted',
}

export function ActivityTimeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn('relative space-y-4', className)}>
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-3">
          {index < items.length - 1 ? (
            <span
              className="absolute left-[13px] top-7 h-[calc(100%-4px)] w-px bg-line"
              aria-hidden
            />
          ) : null}
          <span
            className={cn(
              'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-4 ring-white',
              dotTone[item.tone ?? 'neutral'],
            )}
          >
            {item.icon}
          </span>
          <div className="min-w-0 flex-1 pb-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-medium text-ink">{item.title}</p>
              <time className="text-2xs text-ink-faint">{item.timestamp}</time>
            </div>
            {item.description ? (
              <p className="mt-0.5 text-xs leading-5 text-ink-muted">{item.description}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
