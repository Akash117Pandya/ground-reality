import { ArrowDownRight, ArrowRight, ArrowUpRight, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Card } from './Card'
import { Tooltip } from './Tooltip'

type Tone = 'accent' | 'info' | 'warning' | 'danger' | 'success'

const toneStyles: Record<Tone, { icon: string; bar: string }> = {
  accent: { icon: 'bg-accent-soft text-accent-dark', bar: 'bg-accent' },
  info: { icon: 'bg-info-soft text-[#2F64A8]', bar: 'bg-info' },
  warning: { icon: 'bg-[#FEF3C7] text-[#A97220]', bar: 'bg-warning' },
  danger: { icon: 'bg-[#FEE2E2] text-[#B23C39]', bar: 'bg-danger' },
  success: { icon: 'bg-[#DCFCE7] text-[#1B7D5C]', bar: 'bg-success' },
}

export function KpiCard({
  label,
  value,
  delta,
  deltaLabel,
  icon,
  tone = 'accent',
  footnote,
  tooltip,
  trendPolarity = 'positiveIsDown',
  className,
}: {
  label: string
  value: string
  delta?: number
  deltaLabel?: string
  icon: ReactNode
  tone?: Tone
  footnote?: string
  tooltip?: string
  /** Use 'positiveIsUp' when a rise is good, for example resolved complaints. */
  trendPolarity?: 'positiveIsUp' | 'positiveIsDown'
  className?: string
}) {
  const direction = delta === undefined ? 'flat' : delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
  const DeltaIcon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : ArrowRight
  const deltaIsGood =
    direction === 'flat'
      ? null
      : trendPolarity === 'positiveIsUp'
        ? direction === 'up'
        : direction === 'down'

  return (
    <Card hoverable className={cn('relative overflow-hidden p-4', className)}>
      <span className={cn('absolute inset-x-0 top-0 h-0.5', toneStyles[tone].bar)} aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex min-h-[30px] items-start gap-1 text-2xs font-medium uppercase tracking-[0.05em] text-ink-muted">
            <span className="leading-4">{label}</span>
            {tooltip ? (
              <Tooltip label={tooltip} side="top" className="shrink-0">
                <span className="inline-flex cursor-help text-ink-faint" aria-hidden>
                  <Info size={11} />
                </span>
              </Tooltip>
            ) : null}
          </p>
          <p className="mt-2 text-[22px] font-semibold leading-7 tracking-[-0.01em] text-ink">
            {value}
          </p>
        </div>
        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
            toneStyles[tone].icon,
          )}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-2xs">
        {delta !== undefined ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-semibold',
              deltaIsGood === true && 'text-success',
              deltaIsGood === false && 'text-danger',
              deltaIsGood === null && 'text-ink-muted',
            )}
          >
            <DeltaIcon size={12} strokeWidth={2.2} aria-hidden />
            {Math.abs(delta)}%
          </span>
        ) : null}
        {deltaLabel ? <span className="text-ink-muted">{deltaLabel}</span> : null}
      </div>
      {footnote ? <p className="mt-2 text-2xs text-ink-faint">{footnote}</p> : null}
    </Card>
  )
}
