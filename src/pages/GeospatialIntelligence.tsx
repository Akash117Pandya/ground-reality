import { useMemo } from 'react'
import { MapPin } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import { filterTrendRecords } from '@/utils/trendComparative'
import { buildMapPoints } from '@/utils/dashboardMetrics'
import { activityRecords } from '@/data/activity'
import { constituencies } from '@/data/constituencies'
import { formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { KpiCard } from '@/components/common/KpiCard'
import { PageHeader } from '@/components/common/PageHeader'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { Badge } from '@/components/common/Badge'
import { HotspotMap } from '@/components/dashboard/HotspotMap'
import { RealWorldGeoPanel } from '@/components/realworld/panels'
import { CitizenReportingGeoPanel } from '@/components/reporting/CitizenReportingPanels'

export default function GeospatialIntelligence() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const records = useMemo(() => filterTrendRecords(activityRecords, selectedConstituencyId, range, null, 'all', 'all'), [selectedConstituencyId, range])
  const points = useMemo(() => buildMapPoints(records), [records])
  const selectedConstituency = constituencies.find((item) => item.constituency_id === selectedConstituencyId)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Geospatial Intelligence"
        description="Explore synthetic issue hotspots, ward concentration and geographic distribution."
        eyebrow={<><Badge tone="outline">Analytics</Badge><Badge tone="accent">Geospatial</Badge><SimulatedBadge /></>}
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Scope: {selectedConstituency ? selectedConstituency.constituency_name : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Period: {range.label}
            </span>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Map points" value={formatNumber(points.length)} icon={<MapPin size={16} />} tone="accent" tooltip="Synthetic issue points." footnote="Simulated coordinates." />
        <KpiCard label="Records mapped" value={formatNumber(records.length)} icon={<MapPin size={16} />} tone="info" tooltip="Records in scope." footnote="Synthetic." />
        <KpiCard label="Constituencies" value={formatNumber(selectedConstituencyId ? 1 : constituencies.length)} icon={<MapPin size={16} />} tone="success" tooltip="Constituencies in scope." footnote="Synthetic." />
        <KpiCard label="Wards represented" value={formatNumber(new Set(points.map((point) => point.ward)).size)} icon={<MapPin size={16} />} tone="warning" tooltip="Wards with points." footnote="Synthetic." />
      </div>
      <RealWorldGeoPanel />
      <CitizenReportingGeoPanel />

      <HotspotMap points={points} selectedCategory={null} />
      <Card>
        <CardHeader title="Hotspot ranking" subtitle="Synthetic geographic concentration." />
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">Issue</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Ward</th>
                  <th className="px-3 py-2">Constituency</th>
                  <th className="px-3 py-2">Mentions</th>
                  <th className="px-3 py-2">Severity</th>
                </tr>
              </thead>
              <tbody>
                {points.slice(0, 12).map((point) => (
                  <tr key={point.issueId} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 text-ink">{point.title}</td>
                    <td className="px-3 py-2 text-ink-muted">{point.category}</td>
                    <td className="px-3 py-2 text-ink-muted">{point.ward}</td>
                    <td className="px-3 py-2 text-ink-muted">{point.constituencyName}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(point.count)}</td>
                    <td className="px-3 py-2 text-ink-muted">{point.severity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}