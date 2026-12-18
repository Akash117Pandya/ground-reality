import { useMemo, useState } from 'react'
import { AlertTriangle, Download, Search } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { issues } from '@/data/issues'
import { citizenReports } from '@/data/reports'
import { newsRecords } from '@/data/news'
import { activityRecords } from '@/data/activity'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import { complaintsFromReports } from '@/utils/complaintAnalysis'
import { newsArticles } from '@/utils/newsIntelligence'
import { formatDateTime, formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { RealWorldIssuesPanel } from '@/components/realworld/panels'
import { CitizenReportingSummary } from '@/components/reporting/CitizenReportingPanels'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import type { Issue, Severity } from '@/types'

const SEVERITY_TONE: Record<Severity, 'danger' | 'warning' | 'info' | 'neutral'> = {
  critical: 'danger',
  high: 'warning',
  medium: 'info',
  low: 'neutral',
}

export default function IssueIntelligence() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  const [workspaceIssue, setWorkspaceIssue] = useState<Issue | null>(null)

  const constituencyIssues = useMemo(
    () =>
      selectedConstituencyId
        ? issues.filter((issue) => issue.constituency_id === selectedConstituencyId)
        : issues,
    [selectedConstituencyId],
  )

  const activityInScope = useMemo(
    () =>
      activityRecords.filter((record) => {
        const byConstituency = selectedConstituencyId
          ? record.constituency_id === selectedConstituencyId
          : true
        const key = record.timestamp.slice(0, 10)
        return byConstituency && key >= range.startKey && key <= range.endKey
      }),
    [selectedConstituencyId, range.startKey, range.endKey],
  )

  const complaints = useMemo(
    () =>
      complaintsFromReports(citizenReports).filter((complaint) =>
        selectedConstituencyId ? complaint.constituency_id === selectedConstituencyId : true,
      ),
    [selectedConstituencyId],
  )

  const articles = useMemo(
    () => newsArticles(newsRecords, selectedConstituencyId, { startKey: range.startKey, endKey: range.endKey }),
    [selectedConstituencyId, range.startKey, range.endKey],
  )

  const rankedIssues = useMemo(() => {
    return constituencyIssues
      .map((issue) => {
        const recentReports = activityInScope.filter((record) => record.issue_id === issue.issue_id).length
        const relatedComplaints = complaints.filter((complaint) => complaint.related_issue_id === issue.issue_id).length
        const relatedNews = articles.filter((article) => article.related_issue_ids.includes(issue.issue_id)).length
        const relatedSocial = activityInScope.filter(
          (record) => record.issue_id === issue.issue_id && record.source_type === 'social',
        ).length
        return {
          issue,
          recentReports,
          relatedComplaints,
          relatedNews,
          relatedSocial,
        }
      })
      .filter(({ issue }) => {
        if (categoryFilter !== 'all' && issue.issue_category !== categoryFilter) return false
        if (severityFilter !== 'all' && issue.severity !== severityFilter) return false
        if (statusFilter !== 'all' && issue.status !== statusFilter) return false
        if (search.trim()) {
          const haystack = `${issue.issue_id} ${issue.issue_title} ${issue.description} ${issue.ward}`.toLowerCase()
          if (!haystack.includes(search.trim().toLowerCase())) return false
        }
        return true
      })
      .sort((a, b) => b.issue.report_count - a.issue.report_count)
  }, [constituencyIssues, activityInScope, complaints, articles, categoryFilter, severityFilter, statusFilter, search])

  const emergingIssues = useMemo(
    () =>
      rankedIssues.filter(({ issue, recentReports }) => issue.trend_direction === 'up' && recentReports > 0).slice(0, 6),
    [rankedIssues],
  )

  const activeIssueCount = constituencyIssues.filter((issue) => issue.status !== 'resolved').length
  const criticalIssueCount = constituencyIssues.filter((issue) => issue.severity === 'critical').length

  const exportCsv = () => {
    const header = ['issue_id', 'title', 'category', 'severity', 'status', 'report_count', 'ward', 'first_detected', 'last_updated']
    const rows = rankedIssues.map(({ issue }) => [
      issue.issue_id,
      `"${issue.issue_title.replace(/"/g, '""')}"`,
      issue.issue_category,
      issue.severity,
      issue.status,
      issue.report_count,
      issue.ward,
      issue.first_detected,
      issue.last_updated,
    ])
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'constituency-pulse-issue-intelligence.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Issue Intelligence"
        description="Ranked issues, severity, lifecycle status, supporting records and investigation entry points."
        eyebrow={
          <>
            <Badge tone="outline">Overview</Badge>
            <Badge tone="accent">Core module</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportCsv}>
            Export issues
          </Button>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <AlertTriangle size={11} className="text-accent" />
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Period: {range.label}
            </span>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Issues" value={formatNumber(constituencyIssues.length)} icon={<AlertTriangle size={16} />} tone="accent" tooltip="Issue records in scope." footnote="Synthetic issue records." />
        <KpiCard label="Active Issues" value={formatNumber(activeIssueCount)} icon={<AlertTriangle size={16} />} tone="warning" tooltip="Issues not marked resolved." footnote="Lifecycle status from the dataset." />
        <KpiCard label="Critical Issues" value={formatNumber(criticalIssueCount)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Issues with critical severity." footnote="Severity label from the dataset." />
        <KpiCard label="Emerging Issues" value={formatNumber(emergingIssues.length)} icon={<AlertTriangle size={16} />} tone="info" tooltip="Upward-trending issues with recent activity." footnote="Based on trend direction and recent reports." />
      </div>

      <RealWorldIssuesPanel limit={10} title="Real-world issue records and evidence" />

      <CitizenReportingSummary />

      <Card>
        <CardHeader title="Filters" subtitle="Refine the ranked issue list." />
        <CardBody>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search issues, wards or descriptions"
                className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={[{ value: 'all', label: 'All categories' }, ...Array.from(new Set(constituencyIssues.map((issue) => issue.issue_category))).map((category) => ({ value: category, label: category }))]}
              size="sm"
            />
            <Select
              value={severityFilter}
              onChange={setSeverityFilter}
              options={[
                { value: 'all', label: 'All severities' },
                { value: 'critical', label: 'Critical' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
              size="sm"
            />
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'open', label: 'Open' },
                { value: 'in_progress', label: 'In progress' },
                { value: 'monitoring', label: 'Monitoring' },
                { value: 'resolved', label: 'Resolved' },
              ]}
              size="sm"
            />
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Ranked Issues" subtitle="Sorted by report volume." />
          <CardBody className="space-y-2">
            {rankedIssues.length === 0 ? (
              <EmptyState title="No issues found" description="Adjust the filters to see issue records." />
            ) : (
              rankedIssues.map(({ issue, recentReports, relatedComplaints, relatedNews, relatedSocial }) => (
                <button
                  key={issue.issue_id}
                  type="button"
                  onClick={() => setSelectedIssue(issue)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-2xs text-ink-muted">{issue.issue_id}</span>
                        <Badge tone={SEVERITY_TONE[issue.severity]}>{issue.severity}</Badge>
                        <Badge tone="outline">{issue.status.replace('_', ' ')}</Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-ink">{issue.issue_title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{issue.description}</p>
                      <p className="mt-1 text-2xs text-ink-faint">
                        {issue.issue_category} · {issue.ward} · {formatNumber(issue.report_count)} reports · {recentReports} recent mentions
                      </p>
                    </div>
                    <div className="text-right text-2xs text-ink-muted">
                      <p>Complaints: {formatNumber(relatedComplaints)}</p>
                      <p>News: {formatNumber(relatedNews)}</p>
                      <p>Social: {formatNumber(relatedSocial)}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Emerging Concerns" subtitle="Upward-trending issues with recent activity." />
          <CardBody className="space-y-2">
            {emergingIssues.length === 0 ? (
              <EmptyState title="No emerging issues" description="No upward-trending issue has recent activity." />
            ) : (
              emergingIssues.map(({ issue, recentReports }) => (
                <button
                  key={issue.issue_id}
                  type="button"
                  onClick={() => setSelectedIssue(issue)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <p className="text-sm font-semibold text-ink">{issue.issue_title}</p>
                  <p className="mt-1 text-2xs text-ink-muted">
                    {issue.issue_category} · {issue.ward} · +{recentReports} recent mentions
                  </p>
                </button>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <Modal
        open={Boolean(selectedIssue)}
        onClose={() => setSelectedIssue(null)}
        title="Issue detail"
        description={selectedIssue?.issue_id}
        width="max-w-4xl"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setSelectedIssue(null)}>
              Close
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (selectedIssue) setWorkspaceIssue(selectedIssue)
                setSelectedIssue(null)
              }}
            >
              Open investigation workspace
            </Button>
          </>
        }
      >
        {selectedIssue && (
          <div className="space-y-4">
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-sm font-semibold text-ink">{selectedIssue.issue_title}</p>
              <p className="mt-1 text-xs text-ink-muted">{selectedIssue.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Category</p>
                <p className="mt-1 font-semibold text-ink">{selectedIssue.issue_category}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Severity</p>
                <p className="mt-1 font-semibold text-ink">{selectedIssue.severity}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Status</p>
                <p className="mt-1 font-semibold text-ink">{selectedIssue.status.replace('_', ' ')}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Report count</p>
                <p className="mt-1 font-semibold text-ink">{formatNumber(selectedIssue.report_count)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">First detected</p>
                <p className="mt-1 font-semibold text-ink">{formatDateTime(selectedIssue.first_detected)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Last updated</p>
                <p className="mt-1 font-semibold text-ink">{formatDateTime(selectedIssue.last_updated)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Ward</p>
                <p className="mt-1 font-semibold text-ink">{selectedIssue.ward}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Constituency</p>
                <p className="mt-1 font-semibold text-ink">{selectedIssue.constituency_id}</p>
              </div>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Supporting record IDs</p>
              <p className="mt-1 text-xs text-ink-muted">
                {activityInScope
                  .filter((record) => record.issue_id === selectedIssue.issue_id)
                  .slice(0, 8)
                  .map((record) => record.record_id)
                  .join(', ') || 'No activity records in the selected period.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(workspaceIssue)}
        onClose={() => setWorkspaceIssue(null)}
        title="Investigation Workspace"
        description={workspaceIssue?.issue_id}
        width="max-w-5xl"
        footer={<Button size="sm" onClick={() => setWorkspaceIssue(null)}>Close</Button>}
      >
        {workspaceIssue && (
          <div className="space-y-4">
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-sm font-semibold text-ink">{workspaceIssue.issue_title}</p>
              <p className="mt-1 text-xs text-ink-muted">{workspaceIssue.description}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title="Issue Overview" />
                <CardBody className="space-y-2 text-xs">
                  <p><span className="font-semibold text-ink">Category:</span> {workspaceIssue.issue_category}</p>
                  <p><span className="font-semibold text-ink">Severity:</span> {workspaceIssue.severity}</p>
                  <p><span className="font-semibold text-ink">Status:</span> {workspaceIssue.status.replace('_', ' ')}</p>
                  <p><span className="font-semibold text-ink">Report count:</span> {formatNumber(workspaceIssue.report_count)}</p>
                  <p><span className="font-semibold text-ink">First observed:</span> {formatDateTime(workspaceIssue.first_detected)}</p>
                  <p><span className="font-semibold text-ink">Latest activity:</span> {formatDateTime(workspaceIssue.last_updated)}</p>
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Geographic Scope" />
                <CardBody className="space-y-2 text-xs">
                  <p><span className="font-semibold text-ink">Constituency:</span> {workspaceIssue.constituency_id}</p>
                  <p><span className="font-semibold text-ink">Ward:</span> {workspaceIssue.ward}</p>
                  <p><span className="font-semibold text-ink">Latitude:</span> {workspaceIssue.latitude}</p>
                  <p><span className="font-semibold text-ink">Longitude:</span> {workspaceIssue.longitude}</p>
                </CardBody>
              </Card>
            </div>

            <Card>
              <CardHeader title="Timeline" subtitle="Recent supporting activity records." />
              <CardBody>
                <ul className="space-y-2 text-xs">
                  {activityRecords
                    .filter((record) => record.issue_id === workspaceIssue.issue_id)
                    .slice(-8)
                    .map((record) => (
                      <li key={record.record_id} className="rounded-md border border-line bg-[#FBFCFE] p-2">
                        <span className="font-mono text-2xs text-ink-muted">{record.record_id}</span>
                        <span className="ml-2 text-ink">{record.title}</span>
                        <span className="ml-2 text-ink-faint">{formatDateTime(record.timestamp)}</span>
                      </li>
                    ))}
                </ul>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Complaints" subtitle="Related complaint records." />
              <CardBody>
                <ul className="space-y-2 text-xs">
                  {complaints
                    .filter((complaint) => complaint.related_issue_id === workspaceIssue.issue_id)
                    .slice(0, 8)
                    .map((complaint) => (
                      <li key={complaint.complaint_id} className="rounded-md border border-line bg-[#FBFCFE] p-2">
                        <span className="font-mono text-2xs text-ink-muted">{complaint.complaint_id}</span>
                        <span className="ml-2 text-ink">{complaint.complaint_title}</span>
                        <span className="ml-2 text-ink-faint">{complaint.status}</span>
                      </li>
                    ))}
                  {complaints.filter((complaint) => complaint.related_issue_id === workspaceIssue.issue_id).length === 0 && (
                    <li className="text-ink-muted">No related complaint records in scope.</li>
                  )}
                </ul>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="News" subtitle="Related news articles." />
              <CardBody>
                <ul className="space-y-2 text-xs">
                  {articles
                    .filter((article) => article.related_issue_ids.includes(workspaceIssue.issue_id))
                    .slice(0, 8)
                    .map((article) => (
                      <li key={article.article_id} className="rounded-md border border-line bg-[#FBFCFE] p-2">
                        <span className="font-mono text-2xs text-ink-muted">{article.article_id}</span>
                        <span className="ml-2 text-ink">{article.headline}</span>
                        <span className="ml-2 text-ink-faint">{formatDateTime(article.publication_date)}</span>
                      </li>
                    ))}
                  {articles.filter((article) => article.related_issue_ids.includes(workspaceIssue.issue_id)).length === 0 && (
                    <li className="text-ink-muted">No related news articles in scope.</li>
                  )}
                </ul>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Social Discussions" subtitle="Related social records." />
              <CardBody>
                <ul className="space-y-2 text-xs">
                  {activityRecords
                    .filter((record) => record.issue_id === workspaceIssue.issue_id && record.source_type === 'social')
                    .slice(0, 8)
                    .map((record) => (
                      <li key={record.record_id} className="rounded-md border border-line bg-[#FBFCFE] p-2">
                        <span className="font-mono text-2xs text-ink-muted">{record.record_id}</span>
                        <span className="ml-2 text-ink">{record.title}</span>
                        <span className="ml-2 text-ink-faint">{formatDateTime(record.timestamp)}</span>
                      </li>
                    ))}
                </ul>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Evidence" subtitle="Source record IDs." />
              <CardBody>
                <p className="text-xs text-ink-muted">
                  {activityRecords
                    .filter((record) => record.issue_id === workspaceIssue.issue_id)
                    .slice(0, 12)
                    .map((record) => record.record_id)
                    .join(', ') || 'No supporting records in scope.'}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Intelligence Analysis" subtitle="Evidence-backed summary." />
              <CardBody className="space-y-2 text-xs text-ink-muted">
                <p>
                  This issue has {formatNumber(workspaceIssue.report_count)} recorded reports and {formatNumber(activityRecords.filter((record) => record.issue_id === workspaceIssue.issue_id).length)} in-scope activity mentions.
                </p>
                <p>
                  Reporting is concentrated in {workspaceIssue.ward}. The issue is currently {workspaceIssue.status.replace('_', ' ')}.
                </p>
                <p>
                  Data limitations: all records are synthetic demonstration data. No live feed or real citizen record is connected.
                </p>
              </CardBody>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  )
}
