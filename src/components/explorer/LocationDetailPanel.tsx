import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, History, MapPin, Newspaper, MessageSquareWarning, X } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { issues } from '@/data'
import { buildActivitySeries } from '@/utils/geoAnalytics'
import { SOURCE_LABELS } from '@/utils/dashboardMetrics'
import { formatDateTime, formatNumber, formatRelativeTime } from '@/utils/format'
import type { ActivityRecord, GeographicHotspot, IssueCategory, Severity } from '@/types'

const issueById = new Map(issues.map((issue) => [issue.issue_id, issue]))

const severityMeta: { key: Severity; label: string; color: string }[] = [
  { key: 'critical', label: 'Critical', color: '#DC2626' },
  { key: 'high', label: 'High', color: '#D97706' },
  { key: 'medium', label: 'Medium', color: '#3976C6' },
  { key: 'low', label: 'Low', color: '#15803D' },
]

export function LocationDetailPanel({
  title,
  hierarchy,
  latitude,
  longitude,
  records,
  rangeEndKey,
  selectionKind,
  hotspot,
  onClear,
}: {
  title: string
  hierarchy: string
  latitude: number | null
  longitude: number | null
  records: ActivityRecord[]
  rangeEndKey: string
  selectionKind: 'area' | 'issue' | 'hotspot'
  hotspot?: GeographicHotspot | null
  onClear?: () => void
}) {
  const navigate = useNavigate()

  const detail = useMemo(() => {
    const categoryCounts = new Map<IssueCategory, number>()
    const severityCounts: Record<Severity, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    }
    for (const record of records) {
      categoryCounts.set(
        record.issue_category,
        (categoryCounts.get(record.issue_category) ?? 0) + 1,
      )
      const issue = issueById.get(record.issue_id)
      if (issue) severityCounts[issue.severity] += 1
    }
    const dominant = Array.from(categoryCounts.entries()).sort((a, b) => b[1] - a[1])[0]
    const sorted = records.slice().sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    return {
      dominant,
      severityCounts,
      recent: sorted.slice(0, 3),
      news: sorted.filter((record) => record.source_type === 'news').slice(0, 2),
      complaints: sorted.filter((record) => record.source_type === 'complaint').slice(0, 2),
      history: buildActivitySeries(records, 14, rangeEndKey),
    }
  }, [records, rangeEndKey])

  const total = records.length

  return (
    <Card className="flex h-full max-h-none flex-col xl:max-h-[640px]">
      <CardHeader
        title="Location Details"
        subtitle={
          selectionKind === 'area'
            ? 'Selected geography summary'
            : selectionKind === 'hotspot'
              ? 'Selected hotspot summary'
              : 'Selected issue marker'
        }
        action={
          onClear ? (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear location selection"
              className="rounded p-1 text-ink-faint transition-colors hover:bg-[#F1F5F9] hover:text-ink"
            >
              <X size={14} />
            </button>
          ) : (
            <SimulatedBadge />
          )
        }
      />
      <CardBody className="min-h-0 flex-1 space-y-3.5 overflow-y-auto scrollbar-thin">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-sm font-semibold leading-5 text-ink">{title}</h2>
            <Badge tone="outline">{formatNumber(total)} reports</Badge>
          </div>
          <p className="mt-1 flex items-start gap-1 text-[10px] leading-4 text-ink-muted">
            <MapPin size={10} className="mt-0.5 shrink-0" />
            {hierarchy}
          </p>
          {latitude !== null && longitude !== null ? (
            <p className="mt-1 font-mono text-[10px] text-ink-faint">
              {latitude.toFixed(5)}, {longitude.toFixed(5)}
            </p>
          ) : null}
        </div>

        {total === 0 ? (
          <EmptyState
            title="No records in this location"
            description="The current date range and attribute filters remove all records here."
          />
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-2 rounded-md border border-line bg-[#FBFCFE] p-2.5 text-2xs">
              <div>
                <dt className="text-ink-faint">Leading issue</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {detail.dominant?.[0] ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint">Unique clusters</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {new Set(records.map((record) => record.issue_id)).size}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint">Area type</dt>
                <dd className="mt-0.5 font-medium capitalize text-ink">
                  {selectionKind === 'area' ? 'Geographic area' : selectionKind}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint">Hotspot clusters</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {hotspot ? hotspot.unique_issue_count : '—'}
                </dd>
              </div>
            </dl>

            <section>
              <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                Severity breakdown
              </h3>
              <ul className="space-y-1">
                {severityMeta.map((item) => {
                  const count = detail.severityCounts[item.key]
                  const percent = total > 0 ? (count / total) * 100 : 0
                  return (
                    <li key={item.key} className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden
                      />
                      <span className="w-14 shrink-0 text-[10px] text-ink-muted">
                        {item.label}
                      </span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EDF1F6]">
                        <span
                          className="block h-full rounded-full"
                          style={{ backgroundColor: item.color, width: `${percent}%` }}
                        />
                      </span>
                      <span className="w-6 shrink-0 text-right text-[10px] tabular-nums text-ink">
                        {count}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section>
              <h3 className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                <History size={11} /> Historical activity · 14 days
              </h3>
              <div className="h-[62px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={detail.history} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
                    <ChartTooltip
                      contentStyle={{
                        fontSize: 10,
                        borderRadius: 6,
                        border: '1px solid #E2E8F0',
                      }}
                      formatter={(value) => [`${value} reports`, 'Activity']}
                    />
                    <Line
                      type="monotone"
                      dataKey="reports"
                      stroke="#0F766E"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between text-[9px] text-ink-faint">
                <span>{detail.history[0]?.label}</span>
                <span>{detail.history[detail.history.length - 1]?.label}</span>
              </div>
            </section>

            <section>
              <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                Recent reports
              </h3>
              <ul className="space-y-1.5">
                {detail.recent.map((record) => (
                  <li
                    key={record.record_id}
                    className="rounded border border-line bg-white px-2 py-1.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[9px] font-semibold uppercase tracking-wide text-ink-faint">
                        {SOURCE_LABELS[record.source_type]}
                      </span>
                      <span className="text-[9px] text-ink-faint">
                        {formatRelativeTime(record.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-ink">
                      {record.description}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                <Newspaper size={11} /> Related news records
              </h3>
              {detail.news.length === 0 ? (
                <p className="text-[10px] text-ink-faint">No news records in this filter.</p>
              ) : (
                <ul className="space-y-1">
                  {detail.news.map((record) => (
                    <li key={record.record_id} className="text-[10px] leading-4 text-ink-muted">
                      <span className="block text-ink">{record.title}</span>
                      {formatDateTime(record.timestamp)}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                <MessageSquareWarning size={11} /> Related complaint records
              </h3>
              {detail.complaints.length === 0 ? (
                <p className="text-[10px] text-ink-faint">No complaint records in this filter.</p>
              ) : (
                <ul className="space-y-1">
                  {detail.complaints.map((record) => (
                    <li key={record.record_id} className="text-[10px] leading-4 text-ink-muted">
                      <span className="block text-ink">{record.title}</span>
                      {formatDateTime(record.timestamp)}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        <div className="mt-auto space-y-2 border-t border-line pt-3">
          <Button
            size="sm"
            variant="secondary"
            className="w-full"
            iconRight={<ExternalLink size={12} />}
            onClick={() => navigate('/admin/issue-intelligence')}
          >
            Open in Issue Intelligence
          </Button>
          <p className="text-[9px] leading-4 text-ink-faint">
            This panel uses synthetic records and coordinates. It does not describe a real
            complaint or boundary.
          </p>
        </div>
      </CardBody>
    </Card>
  )
}
