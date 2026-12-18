import { ArrowDownRight, ArrowRight, ArrowUpRight, Crosshair } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'
import type { GeographicHotspot } from '@/types'

function Trend({ direction, percent }: { direction: GeographicHotspot['trend_direction']; percent: number }) {
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : ArrowRight
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-2xs font-medium',
        direction === 'up' && 'text-danger',
        direction === 'down' && 'text-success',
        direction === 'flat' && 'text-ink-muted',
      )}
    >
      <Icon size={11} /> {percent > 0 ? '+' : ''}
      {percent}%
    </span>
  )
}

const severityDots = [
  { key: 'critical', label: 'C', color: '#DC2626' },
  { key: 'high', label: 'H', color: '#D97706' },
  { key: 'medium', label: 'M', color: '#3976C6' },
  { key: 'low', label: 'L', color: '#15803D' },
] as const

export function HotspotPanel({
  hotspots,
  onSelectHotspot,
}: {
  hotspots: GeographicHotspot[]
  onSelectHotspot: (hotspot: GeographicHotspot) => void
}) {
  return (
    <Card>
      <CardHeader
        title="Geographic Issue Hotspots"
        subtitle="Top 8 grid cells of about 2 km, ranked by report volume"
        action={<Badge tone="outline">{hotspots.length} hotspots</Badge>}
      />
      {hotspots.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="No hotspots in scope"
            description="Change the geography, date range or filters to see report concentrations."
          />
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F8FAFC]">
                {[
                  'Hotspot',
                  'Dominant issue',
                  'Reports',
                  'Clusters',
                  'Severity C / H / M / L',
                  'Coordinates',
                  'Trend',
                  'Action',
                ].map((header) => (
                  <th
                    key={header}
                    className={cn(
                      'border-b border-line px-3 py-2.5 text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted',
                      ['Reports', 'Clusters', 'Trend'].includes(header) && 'text-right',
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hotspots.slice(0, 8).map((hotspot) => (
                <tr
                  key={hotspot.hotspot_id}
                  className="border-b border-line last:border-b-0 hover:bg-[#F9FBFD]"
                >
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectHotspot(hotspot)}
                      className="inline-flex items-center gap-1.5 text-left text-xs font-medium text-ink hover:text-accent-dark"
                    >
                      <Crosshair size={12} className="shrink-0 text-ink-faint" />
                      {hotspot.hotspot_name}
                    </button>
                    <span className="mt-0.5 block text-[10px] text-ink-faint">
                      {hotspot.ward} · {hotspot.constituency_name}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-full border border-line bg-white px-2 py-0.5 text-2xs text-ink-muted">
                      {hotspot.dominant_issue}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">
                    {formatNumber(hotspot.total_reports)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs tabular-nums text-ink-muted">
                    {hotspot.unique_issue_count}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="flex items-center gap-2">
                      {severityDots.map((item) => (
                        <span
                          key={item.key}
                          className="inline-flex items-center gap-1 text-[10px] tabular-nums text-ink-muted"
                          title={`${item.key}: ${hotspot.severity_breakdown[item.key]}`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                            aria-hidden
                          />
                          {hotspot.severity_breakdown[item.key]}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[10px] text-ink-muted">
                    {hotspot.center_latitude.toFixed(4)}, {hotspot.center_longitude.toFixed(4)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Trend direction={hotspot.trend_direction} percent={hotspot.trend_percent} />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectHotspot(hotspot)}
                      className="rounded px-1.5 py-1 text-2xs font-medium text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="border-t border-line px-4 py-2 text-[10px] leading-4 text-ink-faint">
        Hotspots use fixed 0.02° grid cells (about 2 km). Report density is not a claim of higher
        real-world severity.
      </p>
    </Card>
  )
}
