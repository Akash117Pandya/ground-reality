import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

type Tone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'outline'

const tones: Record<Tone, string> = {
  neutral: 'bg-neutral-soft text-neutral border-line',
  accent: 'bg-accent-soft text-accent-dark border-[#99F6E4]',
  info: 'bg-info-soft text-info-dark border-[#BFDBFE]',
  success: 'bg-success-soft text-success border-[#BBF7D0]',
  warning: 'bg-warning-soft text-warning border-[#FDE68A]',
  danger: 'bg-danger-soft text-danger border-[#FECACA]',
  outline: 'bg-white text-ink-muted border-line',
}

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}: {
  children: ReactNode
  tone?: Tone
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-2xs font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden /> : null}
      {children}
    </span>
  )
}
