import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { SeverityBadge } from '@/components/common/StatusBadges'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/common/Badge'
import { formatNumber } from '@/utils/format'
import type { RankedIssue } from '@/utils/dashboardMetrics'

function TrendIcon({ trend }: { trend: RankedIssue['trend'] }) {
  if (trend === 'up') return <TrendingUp size={13} className="text-danger" aria-label="Rising" />
  if (trend === 'down')
    return <TrendingDown size={13} className="text-success" aria-label="Falling" />
  return <Minus size={13} className="text-ink-faint" aria-label="Flat" />
}

export function TopIssuesPanel({
  issues,
  totalReports,
  categoryLabel,
}: {
  issues: RankedIssue[]
  totalReports: number
  categoryLabel?: string | null
}) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Top Issues Across Constituencies"
        subtitle={
          categoryLabel
            ? `${issues.length} ranked clusters in ${categoryLabel}`
            : 'Ranked by raw mention volume in the selected period'
        }
        action={
          <Link
            to="/admin/issue-intelligence"
            className="inline-flex items-center gap-1 rounded px-1 text-xs font-medium text-accent-dark transition-colors hover:text-accent"
          >
            View all issues <ArrowRight size={13} />
          </Link>
        }
      />
      <CardBody className="flex-1 space-y-2.5">
        {issues.length === 0 ? (
          <EmptyState
            title="No ranked issues"
            description="No issue clusters match the current constituency, date range and category filter."
          />
        ) : (
          issues.map((issue, index) => (
            <article
              key={issue.issueId}
              className="rounded-md border border-line bg-[#FBFCFE] p-3 transition-colors hover:border-[#D5DEEA] hover:bg-white"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-line bg-white text-2xs font-semibold text-ink-muted">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <h4 className="min-w-0 flex-1 text-sm font-semibold leading-5 text-ink">
                      {issue.title}
                    </h4>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <SeverityBadge severity={issue.severity} />
                      <TrendIcon trend={issue.trend} />
                    </div>
                  </div>
                  <p className="mt-0.5 text-2xs text-ink-muted">
                    {issue.category} · {issue.ward}, {issue.constituencyName}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-muted">
                    {issue.description}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EDF1F6]">
                      <span
                        className="block h-full rounded-full bg-accent"
                        style={{ width: `${Math.max(3, issue.percentage)}%` }}
                        aria-hidden
                      />
                    </div>
                    <span className="shrink-0 text-2xs font-medium tabular-nums text-ink">
                      {formatNumber(issue.count)} reports
                    </span>
                    <span className="shrink-0 text-2xs tabular-nums text-ink-faint">
                      {issue.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-2xs text-ink-faint">
          <span className="inline-flex items-center gap-1">
            <Badge tone="outline">Deduplicated by issue cluster</Badge>
            {formatNumber(totalReports)} raw records in scope
          </span>
          <Link
            to="/admin/issue-intelligence"
            className="inline-flex items-center gap-1 font-medium text-ink-muted transition-colors hover:text-ink"
          >
            Issue Intelligence <ArrowUpRight size={12} />
          </Link>
        </div>
      </CardBody>
    </Card>
  )
}
