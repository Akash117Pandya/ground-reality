import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Card, CardHeader } from '@/components/common/Card'
import { ChartSkeleton } from '@/components/common/LoadingState'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'

/**
 * Shared frame for Recharts visualisations: header, states and fixed height.
 * Pages supply the chart itself as children.
 */
export function ChartContainer({
  title,
  subtitle,
  action,
  height = 260,
  loading = false,
  error,
  onRetry,
  empty = false,
  emptyMessage = 'There is no data for the selected filters yet.',
  footnote,
  children,
  className,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  height?: number
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  empty?: boolean
  emptyMessage?: string
  footnote?: string
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader title={title} subtitle={subtitle} action={action} />
      <div className="flex flex-1 flex-col justify-center p-5">
        {error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : loading ? (
          <ChartSkeleton height={height} />
        ) : empty ? (
          <EmptyState title="No data" description={emptyMessage} />
        ) : (
          <div style={{ height }}>{children}</div>
        )}
      </div>
      {footnote ? (
        <p className="border-t border-line px-5 py-2.5 text-2xs text-ink-faint">{footnote}</p>
      ) : null}
    </Card>
  )
}
