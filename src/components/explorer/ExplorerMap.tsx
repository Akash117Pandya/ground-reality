import { useEffect, useMemo } from 'react'
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { RotateCcw } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { categoryColors } from '@/constants/design'
import { formatDateTime, formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'
import type { IssueCategory, IssueLocation, Severity } from '@/types'

export type ExplorerLayer = 'standard' | 'heatmap' | 'category' | 'severity' | 'cluster'

export const EXPLORER_LAYERS: { value: ExplorerLayer; label: string }[] = [
  { value: 'standard', label: 'Standard map' },
  { value: 'heatmap', label: 'Issue heatmap' },
  { value: 'category', label: 'Category distribution' },
  { value: 'severity', label: 'Severity view' },
  { value: 'cluster', label: 'Cluster view' },
]

const severityColors: Record<Severity, string> = {
  critical: '#DC2626',
  high: '#D97706',
  medium: '#3976C6',
  low: '#15803D',
}

const severityLabels: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

interface MapFocus {
  latitude: number
  longitude: number
  key: number
}

function MapController({
  points,
  focus,
  fitKey,
  fitSignal,
}: {
  points: IssueLocation[]
  focus: MapFocus | null
  fitKey: string
  fitSignal: number
}) {
  const map = useMap()

  useEffect(() => {
    map.invalidateSize()
  }, [map])

  useEffect(() => {
    if (points.length === 0) return
    // Wait for the responsive grid to take its final size before fitting.
    const timer = window.setTimeout(() => {
      map.invalidateSize()
      const bounds = L.latLngBounds(
        points.map((point) => [point.latitude, point.longitude] as [number, number]),
      )
      if (!bounds.isValid()) return
      if (points.length === 1) {
        map.setView([points[0].latitude, points[0].longitude], 11, { animate: false })
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 11, animate: false })
      }
    }, 60)
    return () => window.clearTimeout(timer)
    // The fit key encodes the current point set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, fitSignal, map])

  useEffect(() => {
    if (!focus) return
    map.setView(
      [focus.latitude, focus.longitude],
      Math.max(map.getZoom(), 11),
      { animate: false },
    )
  }, [focus, map])

  return null
}

function PointPopup({ point }: { point: IssueLocation }) {
  return (
    <div className="w-[250px] space-y-1.5 text-xs leading-5 text-ink">
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold">{point.issue_title}</span>
        <span
          className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase text-white"
          style={{ backgroundColor: severityColors[point.severity] }}
        >
          {severityLabels[point.severity]}
        </span>
      </div>
      <p className="text-[11px] text-ink-muted">
        {point.issue_id} · {point.issue_category}
      </p>
      <p className="text-[11px] text-ink-muted">
        {point.ward}, {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
      </p>
      <div className="grid grid-cols-2 gap-1 rounded border border-line bg-[#FBFCFE] p-1.5 text-[10px]">
        <span className="text-ink-faint">Reports</span>
        <span className="text-right font-semibold">{formatNumber(point.report_count)}</span>
        <span className="text-ink-faint">First reported</span>
        <span className="text-right">{formatDateTime(point.first_reported)}</span>
        <span className="text-ink-faint">Last updated</span>
        <span className="text-right">{formatDateTime(point.last_updated)}</span>
        <span className="text-ink-faint">Verification</span>
        <span className="text-right capitalize">
          {point.verification_status.replace('_', ' ')}
        </span>
      </div>
      <p className="text-[9px] text-ink-faint">
        Synthetic coordinate · not a verified complaint location
      </p>
    </div>
  )
}

interface Cluster {
  id: string
  latitude: number
  longitude: number
  total: number
  points: IssueLocation[]
}

function buildClusters(points: IssueLocation[]): Cluster[] {
  const cell = 0.03
  const grouped = new Map<string, IssueLocation[]>()
  for (const point of points) {
    const key = `${Math.floor(point.latitude / cell)}_${Math.floor(point.longitude / cell)}`
    const list = grouped.get(key) ?? []
    list.push(point)
    grouped.set(key, list)
  }
  return Array.from(grouped.entries()).map(([key, items]) => ({
    id: `cluster-${key.replace(/_/g, '-')}`,
    latitude: items.reduce((sum, point) => sum + point.latitude, 0) / items.length,
    longitude: items.reduce((sum, point) => sum + point.longitude, 0) / items.length,
    total: items.reduce((sum, point) => sum + point.report_count, 0),
    points: items,
  }))
}

function ClusterMarker({
  cluster,
  onSelectPoint,
}: {
  cluster: Cluster
  onSelectPoint: (point: IssueLocation) => void
}) {
  const map = useMap()
  const radius = Math.min(30, 13 + Math.sqrt(cluster.total) * 1.1)

  return (
    <CircleMarker
      center={[cluster.latitude, cluster.longitude]}
      radius={radius}
      pathOptions={{
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#142238',
        fillOpacity: 0.82,
      }}
      eventHandlers={{
        click: () => {
          if (cluster.points.length === 1) {
            onSelectPoint(cluster.points[0])
            return
          }
          const bounds = L.latLngBounds(
            cluster.points.map((point) => [point.latitude, point.longitude] as [number, number]),
          )
          map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 })
        },
      }}
    >
      <Tooltip permanent direction="center" opacity={1} className="!border-0 !bg-transparent !p-0 !shadow-none">
        <span className="text-[11px] font-bold text-white">{cluster.total}</span>
      </Tooltip>
      <Popup>
        <div className="w-[220px] space-y-1 text-xs">
          <p className="font-semibold">
            {cluster.points.length} issue clusters · {formatNumber(cluster.total)} reports
          </p>
          <ul className="space-y-0.5 text-[11px] text-ink-muted">
            {cluster.points.slice(0, 3).map((point) => (
              <li key={point.issue_id} className="flex justify-between gap-2">
                <span className="truncate">{point.issue_title}</span>
                <span className="shrink-0 tabular-nums">{point.report_count}</span>
              </li>
            ))}
          </ul>
          <p className="text-[9px] text-ink-faint">Click the cluster to zoom in.</p>
        </div>
      </Popup>
    </CircleMarker>
  )
}

function MapLegend({
  mode,
  points,
}: {
  mode: ExplorerLayer
  points: IssueLocation[]
}) {
  const categories = Array.from(new Set(points.map((point) => point.issue_category)))
  const severities = Array.from(new Set(points.map((point) => point.severity)))

  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-[600] max-w-[280px] rounded-md border border-line bg-white/95 p-2 shadow-card backdrop-blur-sm">
      <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
        {mode === 'category'
          ? 'Issue category'
          : mode === 'severity'
            ? 'Severity'
            : mode === 'heatmap'
              ? 'Report concentration'
              : mode === 'cluster'
                ? 'Clustered reports'
                : 'Issue markers'}
      </p>
      <ul className="flex flex-wrap gap-x-2.5 gap-y-1">
        {mode === 'category'
          ? categories.map((category: IssueCategory) => (
              <li key={category} className="flex items-center gap-1 text-[10px] text-ink-muted">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: categoryColors[category] }}
                  aria-hidden
                />
                {category}
              </li>
            ))
          : mode === 'severity'
            ? severities.map((severity) => (
                <li key={severity} className="flex items-center gap-1 text-[10px] text-ink-muted">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: severityColors[severity] }}
                    aria-hidden
                  />
                  {severityLabels[severity]}
                </li>
              ))
            : mode === 'heatmap'
              ? [
                  { label: 'Low', color: '#0F766E' },
                  { label: 'Medium', color: '#D97706' },
                  { label: 'High', color: '#DC2626' },
                ].map((item) => (
                  <li key={item.label} className="flex items-center gap-1 text-[10px] text-ink-muted">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    {item.label}
                  </li>
                ))
              : mode === 'cluster'
                ? [
                    { label: 'Circle = grouped issues', color: '#142238' },
                    { label: 'Number = reports', color: '#64748B' },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center gap-1 text-[10px] text-ink-muted"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden
                      />
                      {item.label}
                    </li>
                  ))
                : [
                    { label: 'Issue cluster', color: '#0F766E' },
                    { label: 'Size = report count', color: '#64748B' },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center gap-1 text-[10px] text-ink-muted"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden
                      />
                      {item.label}
                    </li>
                  ))}
      </ul>
    </div>
  )
}

export function ExplorerMap({
  points,
  mode,
  onModeChange,
  selectedIssueId,
  onSelectPoint,
  focus,
  fitKey,
  fitSignal,
  onResetView,
  className,
}: {
  points: IssueLocation[]
  mode: ExplorerLayer
  onModeChange: (mode: ExplorerLayer) => void
  selectedIssueId: string | null
  onSelectPoint: (point: IssueLocation) => void
  focus: MapFocus | null
  fitKey: string
  fitSignal: number
  onResetView: () => void
  className?: string
}) {
  const maxReports = useMemo(
    () => Math.max(1, ...points.map((point) => point.report_count)),
    [points],
  )
  const clusters = useMemo(() => buildClusters(points), [points])

  const fillFor = (point: IssueLocation) => {
    if (mode === 'severity') return severityColors[point.severity]
    if (mode === 'category') return categoryColors[point.issue_category] ?? '#64748B'
    if (mode === 'heatmap') {
      const ratio = point.report_count / maxReports
      if (ratio > 0.66) return '#DC2626'
      if (ratio > 0.33) return '#D97706'
      return '#0F766E'
    }
    return '#0F766E'
  }

  return (
    <Card className={cn('flex flex-col overflow-hidden', className)}>
      <CardHeader
        title="Issue Map"
        subtitle={
          mode === 'cluster'
            ? `${clusters.length} clusters from ${points.length} issue locations`
            : `${points.length} mapped issue clusters · synthetic coordinates`
        }
        action={
          <div className="flex items-center gap-1.5">
            <Select
              size="sm"
              value={mode}
              options={EXPLORER_LAYERS}
              onChange={(value) => onModeChange(value as ExplorerLayer)}
              className="w-[168px]"
            />
            <Button
              size="sm"
              variant="secondary"
              icon={<RotateCcw size={13} />}
              onClick={onResetView}
              aria-label="Reset map view"
            >
              Reset view
            </Button>
          </div>
        }
      />
      <div className="relative flex-1">
        <div className="relative h-[400px] w-full md:h-[520px]">
          <MapContainer
            center={[22.9, 79.15]}
            zoom={7}
            scrollWheelZoom
            className="h-full w-full bg-[#EEF2F7]"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={18}
              attribution="&copy; OpenStreetMap contributors"
            />
            <MapController
              points={points}
              focus={focus}
              fitKey={fitKey}
              fitSignal={fitSignal}
            />

            {mode === 'cluster'
              ? clusters.map((cluster) => (
                  <ClusterMarker
                    key={cluster.id}
                    cluster={cluster}
                    onSelectPoint={onSelectPoint}
                  />
                ))
              : points.map((point) => {
                  const isSelected = selectedIssueId === point.issue_id
                  const radius =
                    mode === 'heatmap'
                      ? Math.min(38, 14 + Math.sqrt(point.report_count) * 3)
                      : Math.min(20, 7 + Math.sqrt(point.report_count) * 1.1)
                  return (
                    <CircleMarker
                      key={point.issue_id}
                      center={[point.latitude, point.longitude]}
                      radius={radius}
                      pathOptions={{
                        color: isSelected ? '#142238' : '#FFFFFF',
                        weight: isSelected ? 3 : 1.5,
                        fillColor: fillFor(point),
                        fillOpacity: mode === 'heatmap' ? 0.32 : 0.85,
                      }}
                      eventHandlers={{ click: () => onSelectPoint(point) }}
                    >
                      <Popup maxWidth={280}>
                        <PointPopup point={point} />
                      </Popup>
                    </CircleMarker>
                  )
                })}
          </MapContainer>

          <div className="pointer-events-none absolute right-3 top-3 z-[600] rounded-md border border-line bg-white/95 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#8A6420] shadow-card">
            Fictional geography · synthetic points
          </div>

          <MapLegend mode={mode} points={points} />

          {points.length === 0 ? (
            <div className="pointer-events-none absolute inset-0 z-[550] flex items-center justify-center bg-white/55">
              <div className="rounded-lg border border-line bg-white px-4 py-3 text-center shadow-card">
                <p className="text-xs font-semibold text-ink">No mapped issues</p>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  Change the geography, date range or attribute filters.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2">
        <p className="text-[10px] leading-4 text-ink-faint">
          {mode === 'heatmap'
            ? 'Heatmap is a report-weighted circle overlay. The Leaflet heat plugin is not installed, so larger and warmer circles show higher report concentration.'
            : mode === 'cluster'
              ? 'Clusters use 0.03° grid cells (about 3 km). Click a cluster to zoom; click the count for a report summary.'
              : 'Marker size follows report count. Click a marker to open the location panel.'}{' '}
          All coordinates are synthetic.
        </p>
        <SimulatedBadge>Simulated map</SimulatedBadge>
      </div>
    </Card>
  )
}
