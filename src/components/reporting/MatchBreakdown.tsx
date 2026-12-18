import { Badge } from '@/components/common/Badge'
import { cn } from '@/utils/cn'

export type ScoreTone = 'danger' | 'warning' | 'info' | 'neutral'

export function scoreTone(score: number): ScoreTone {
  if (score >= 90) return 'danger'
  if (score >= 75) return 'warning'
  if (score >= 50) return 'info'
  return 'neutral'
}

export function scoreLabel(score: number): string {
  if (score >= 90) return 'Very strong match'
  if (score >= 75) return 'Strong potential match'
  if (score >= 50) return 'Possible related issue'
  return 'Insufficient evidence'
}

const BARS = [
  { key: 'geographic', label: 'Geographic similarity', weight: 35, color: '#0F766E' },
  { key: 'category', label: 'Category compatibility', weight: 20, color: '#3976C6' },
  { key: 'description', label: 'Description similarity', weight: 30, color: '#7C3AED' },
  { key: 'temporal', label: 'Temporal proximity', weight: 15, color: '#C99A2E' },
] as const

export function MatchBreakdown({
  score,
  breakdown,
  reasons,
  className,
}: {
  score: number
  breakdown: { geographic: number; category: number; description: number; temporal: number }
  reasons?: string[]
  className?: string
}) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold tabular-nums text-ink">{score}</span>
          <span className="text-2xs uppercase tracking-wide text-ink-faint">of 100</span>
        </div>
        <Badge tone={scoreTone(score)}>{scoreLabel(score)}</Badge>
      </div>
      <div className="space-y-2">
        {BARS.map((bar) => {
          const value = breakdown[bar.key]
          const share = Math.min(100, (value / bar.weight) * 100)
          return (
            <div key={bar.key}>
              <div className="flex items-center justify-between text-2xs text-ink-muted">
                <span>
                  {bar.label} <span className="text-ink-faint">({bar.weight}%)</span>
                </span>
                <span className="tabular-nums">
                  {value} / {bar.weight}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EEF2F7]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${share}%`, backgroundColor: bar.color }}
                />
              </div>
            </div>
          )
        })}
      </div>
      {reasons?.length ? (
        <ul className="space-y-1 rounded-md border border-line bg-[#FBFCFE] p-2.5 text-2xs text-ink-muted">
          {reasons.map((reason) => (
            <li key={reason}>• {reason}</li>
          ))}
        </ul>
      ) : null}
      <p className="text-2xs text-ink-faint">
        The score is a review signal. It does not prove that two reports describe the same problem.
      </p>
    </div>
  )
}
