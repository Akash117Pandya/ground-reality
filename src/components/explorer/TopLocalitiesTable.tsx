import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ArrowDownRight, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { cn } from '@/utils/cn'
import { formatNumber } from '@/utils/format'
import type { LocalityRow } from '@/utils/geoAnalytics'

type SortKey = 'locality' | 'reports' | 'dominantIssue'

export function TopLocalitiesTable({
  rows,
  onSelectLocality,
}: {
  rows: LocalityRow[]
  onSelectLocality: (row: LocalityRow) => void
}) {
  const [sortKey, setSortKey] = useState<SortKey>('reports')
  const [ascending, setAscending] = useState(false)

  const sorted = useMemo(() => {
    return rows.slice().sort((a, b) => {
      if (sortKey === 'reports') {
        return ascending ? a.reports - b.reports : b.reports - a.reports
      }
      const result = a[sortKey].localeCompare(b[sortKey])
      return ascending ? result : -result
    })
  }, [rows, sortKey, ascending])

  const toggle = (key: SortKey) => {
    if (sortKey === key) setAscending((value) => !value)
    else {
      setSortKey(key)
      setAscending(key !== 'reports')
    }
  }

  const header = (key: SortKey, label: string, numeric = false) => (
    <th
      scope="col"
      aria-sort={sortKey === key ? (ascending ? 'ascending' : 'descending') : 'none'}
      className={cn(
        'border-b border-line px-3.5 py-2.5 text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted',
        numeric && 'text-right',
      )}
    >
      <button
        type="button"
        onClick={() => toggle(key)}
        className={cn(
          'inline-flex items-center gap-1 transition-colors hover:text-ink',
          numeric && 'flex-row-reverse',
        )}
      >
        {label}
        {sortKey === key ? (
          ascending ? (
            <ArrowUp size={11} />
          ) : (
            <ArrowDown size={11} />
          )
        ) : (
          <ArrowUpDown size={11} className="text-ink-faint" />
        )}
      </button>
    </th>
  )

  return (
    <Card>
      <CardHeader
        title="Top Reporting Localities"
        subtitle="Locality ranking with dominant issue and recent trend"
        action={<Badge tone="outline">{rows.length} localities</Badge>}
      />
      {rows.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="No locality activity"
            description="Change the geography, date range or filters to see ranked localities."
          />
        </div>
      ) : (
        <div className="max-h-[420px] w-full overflow-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#F8FAFC]">
                {header('locality', 'Locality')}
                <th className="border-b border-line px-3.5 py-2.5 text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted">
                  Ward / Constituency
                </th>
                {header('reports', 'Reports', true)}
                {header('dominantIssue', 'Dominant issue')}
                <th className="border-b border-line px-3.5 py-2.5 text-right text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted">
                  Trend
                </th>
                <th className="border-b border-line px-3.5 py-2.5 text-right text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => {
                const TrendIcon =
                  row.trendDirection === 'up'
                    ? ArrowUpRight
                    : row.trendDirection === 'down'
                      ? ArrowDownRight
                      : ArrowRight
                return (
                  <tr key={row.localityId} className="border-b border-line last:border-b-0 hover:bg-[#F9FBFD]">
                    <td className="px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectLocality(row)}
                        className="text-left text-xs font-medium text-ink hover:text-accent-dark"
                      >
                        {row.locality}
                      </button>
                    </td>
                    <td className="px-3.5 py-2.5 text-[11px] text-ink-muted">
                      {row.ward} · {row.constituencyName}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">
                      {formatNumber(row.reports)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded-full border border-line bg-white px-2 py-0.5 text-2xs text-ink-muted">
                        {row.dominantIssue}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 text-2xs font-medium',
                          row.trendDirection === 'up' && 'text-danger',
                          row.trendDirection === 'down' && 'text-success',
                          row.trendDirection === 'flat' && 'text-ink-muted',
                        )}
                      >
                        <TrendIcon size={11} />
                        {row.trendPercent > 0 ? '+' : ''}
                        {row.trendPercent}%
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectLocality(row)}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-2xs font-medium text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink"
                      >
                        Map <MapPin size={10} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="border-t border-line px-4 py-2 text-[10px] leading-4 text-ink-faint">
        Trend compares the last 7 days of the selected period with the 7 days before it.
      </p>
    </Card>
  )
}
