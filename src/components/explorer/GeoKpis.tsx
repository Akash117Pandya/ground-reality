import {
  AlertTriangle,
  FileBarChart2,
  Layers,
  MapPinned,
  Siren,
  type LucideIcon,
} from 'lucide-react'
import { KpiCard } from '@/components/common/KpiCard'
import { Card } from '@/components/common/Card'
import { Skeleton } from '@/components/common/LoadingState'
import type { GeoKpi } from '@/utils/geoAnalytics'

const meta: Record<string, { icon: LucideIcon; tone: 'accent' | 'info' | 'warning' | 'danger' | 'success' }> = {
  reports: { icon: FileBarChart2, tone: 'info' },
  active: { icon: AlertTriangle, tone: 'accent' },
  critical: { icon: Siren, tone: 'danger' },
  wards: { icon: MapPinned, tone: 'warning' },
  hotspots: { icon: Layers, tone: 'success' },
}

export function GeoKpis({ metrics, loading = false }: { metrics: GeoKpi[]; loading?: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} className="space-y-3 p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-14" />
            <Skeleton className="h-3 w-full" />
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {metrics.map((metric) => {
        const item = meta[metric.key]
        const Icon = item?.icon ?? FileBarChart2
        return (
          <KpiCard
            key={metric.key}
            label={metric.label}
            value={metric.value.toLocaleString('en-IN')}
            icon={<Icon size={16} />}
            tone={item?.tone ?? 'accent'}
            tooltip={metric.tooltip}
            footnote={metric.description}
          />
        )
      })}
    </div>
  )
}
