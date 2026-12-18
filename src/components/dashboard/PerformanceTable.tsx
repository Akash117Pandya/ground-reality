import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { SearchInput } from '@/components/common/SearchInput'
import { EmptyState } from '@/components/common/EmptyState'
import { cn } from '@/utils/cn'
import { formatNumber } from '@/utils/format'
import type { PerformanceRow } from '@/utils/dashboardMetrics'

type SortKey =
  | 'constituencyName'
  | 'totalReports'
  | 'activeIssues'
  | 'criticalIssues'
  | 'resolvedComplaints'
  | 'leadingIssue'

const columns: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: 'constituencyName', label: 'Constituency' },
  { key: 'totalReports', label: 'Total Reports', numeric: true },
  { key: 'activeIssues', label: 'Active Issues', numeric: true },
  { key: 'criticalIssues', label: 'Critical Issues', numeric: true },
  { key: 'resolvedComplaints', label: 'Resolved Complaints', numeric: true },
  { key: 'leadingIssue', label: 'Leading Issue' },
]

export function PerformanceTable({
  rows,
  selectedConstituencyId,
  onSelectConstituency,
}: {
  rows: PerformanceRow[]
  selectedConstituencyId: string
  onSelectConstituency: (id: string) => void
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('totalReports')
  const [ascending, setAscending] = useState(false)

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = term
      ? rows.filter((row) =>
          `${row.constituencyName} ${row.district} ${row.leadingIssue}`.toLowerCase().includes(term),
        )
      : rows
    return filtered.slice().sort((a, b) => {
      const left = a[sortKey]
      const right = b[sortKey]
      const result =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right))
      return ascending ? result : -result
    })
  }, [rows, query, sortKey, ascending])

  const totals = useMemo(
    () =>
      rows.reduce(
        (sum, row) => ({
          totalReports: sum.totalReports + row.totalReports,
          activeIssues: sum.activeIssues + row.activeIssues,
          criticalIssues: sum.criticalIssues + row.criticalIssues,
          resolvedComplaints: sum.resolvedComplaints + row.resolvedComplaints,
        }),
        { totalReports: 0, activeIssues: 0, criticalIssues: 0, resolvedComplaints: 0 },
      ),
    [rows],
  )

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setAscending((value) => !value)
    } else {
      setSortKey(key)
      setAscending(key === 'constituencyName' || key === 'leadingIssue')
    }
  }

  return (
    <Card>
      <CardHeader
        title="Constituency Performance Summary"
        subtitle="Comparison across the five fictional constituencies in the current period"
        action={
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search constituencies"
            ariaLabel="Search constituencies in the performance table"
            size="sm"
            className="w-[200px]"
          />
        }
      />
      {visible.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="No matching constituency"
            description="Clear the search to see all five synthetic constituencies."
            action={
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-md border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-[#F4F7FA]"
              >
                Clear search
              </button>
            }
          />
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F8FAFC]">
                {columns.map((column) => {
                  const isActive = sortKey === column.key
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      aria-sort={
                        isActive ? (ascending ? 'ascending' : 'descending') : 'none'
                      }
                      className={cn(
                        'border-b border-line px-3.5 py-2.5 text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted',
                        column.numeric && 'text-right',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className={cn(
                          'inline-flex items-center gap-1 transition-colors hover:text-ink',
                          column.numeric && 'flex-row-reverse',
                        )}
                      >
                        {column.label}
                        {isActive ? (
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
                })}
                <th className="border-b border-line px-3.5 py-2.5 text-right text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const isSelected = selectedConstituencyId === row.constituencyId
                return (
                  <tr
                    key={row.constituencyId}
                    className={cn(
                      'border-b border-line transition-colors last:border-b-0 hover:bg-[#F9FBFD]',
                      isSelected && 'bg-[#F2F7F7]',
                    )}
                  >
                    <td className="px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectConstituency(row.constituencyId)}
                        className="text-left"
                        title="Use this constituency across the dashboard"
                      >
                        <span className="block text-sm font-medium text-ink">
                          {row.constituencyName}
                        </span>
                        <span className="block text-[10px] text-ink-faint">{row.district}</span>
                      </button>
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-sm tabular-nums text-ink">
                      {formatNumber(row.totalReports)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-sm tabular-nums text-ink">
                      {formatNumber(row.activeIssues)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-sm tabular-nums">
                      <span
                        className={cn(
                          'font-medium',
                          row.criticalIssues > 0 ? 'text-[#B23C39]' : 'text-ink-muted',
                        )}
                      >
                        {formatNumber(row.criticalIssues)}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-sm tabular-nums text-ink">
                      {formatNumber(row.resolvedComplaints)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded-full border border-line bg-white px-2 py-0.5 text-2xs text-ink-muted">
                        {row.leadingIssue}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConstituency(row.constituencyId)
                          navigate('/admin/constituency-explorer')
                        }}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-2xs font-medium text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink"
                      >
                        Open <ExternalLink size={11} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#FBFCFE]">
                <td className="px-3.5 py-2.5 text-2xs font-semibold uppercase tracking-wide text-ink-muted">
                  Total (all five)
                </td>
                <td className="px-3.5 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">
                  {formatNumber(totals.totalReports)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">
                  {formatNumber(totals.activeIssues)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">
                  {formatNumber(totals.criticalIssues)}
                </td>
                <td className="px-3.5 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">
                  {formatNumber(totals.resolvedComplaints)}
                </td>
                <td className="px-3.5 py-2.5" />
                <td className="px-3.5 py-2.5" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      <div className="border-t border-line px-4 py-2 text-[10px] text-ink-faint">
        Issue totals are de-duplicated by cluster. Report counts are raw mentions. Select a
        constituency name to apply it across the dashboard.
      </div>
    </Card>
  )
}
