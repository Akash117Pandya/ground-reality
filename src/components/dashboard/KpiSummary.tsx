import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  FileBarChart2,
  MapPinned,
  Siren,
  type LucideIcon,
} from 'lucide-react'
import { KpiCard } from '@/components/common/KpiCard'
import { Card } from '@/components/common/Card'
import { Skeleton } from '@/components/common/LoadingState'
import { formatNumber } from '@/utils/format'
import type { KpiMetric } from '@/utils/dashboardMetrics'

const meta: Record<
  string,
  {
    icon: LucideIcon
    tone: 'accent' | 'info' | 'warning' | 'danger' | 'success'
    footnote: string
  }
> = {
  reports: {
    icon: FileBarChart2,
    tone: 'info',
    footnote: 'Raw mentions · all four sources',
  },
  active: {
    icon: AlertTriangle,
    tone: 'accent',
    footnote: 'Deduplicated issue clusters',
  },
  critical: {
    icon: Siren,
    tone: 'danger',
    footnote: 'Severity rule: critical',
  },
  constituencies: {
    icon: MapPinned,
    tone: 'info',
    footnote: 'Fictional administrative areas',
  },
  resolved: {
    icon: CheckCircle2,
    tone: 'success',
    footnote: 'Complaint portal only',
  },
  today: {
    icon: CalendarPlus,
    tone: 'warning',
    footnote: 'Simulated day: 12 Dec 2026',
  },
}

export function KpiSummary({
  metrics,
  loading = false,
}: {
  metrics: KpiMetric[]
  loading?: boolean
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="space-y-3 p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-14" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {metrics.map((metric) => {
        const item = meta[metric.key]
        const Icon = item?.icon ?? FileBarChart2
        return (
          <KpiCard
            key={metric.key}
            label={metric.label}
            value={formatNumber(metric.value)}
            icon={<Icon size={16} strokeWidth={1.9} />}
            tone={item?.tone ?? 'accent'}
            delta={metric.delta}
            deltaLabel={metric.deltaLabel}
            tooltip={metric.tooltip}
            trendPolarity={metric.trendPolarity}
            footnote={item?.footnote ?? metric.description}
          />
        )
      })}
    </div>
  )
}
