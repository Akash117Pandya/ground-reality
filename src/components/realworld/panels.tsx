import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  Database,
  ExternalLink,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/context/AppContext'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { Select } from '@/components/common/Select'
import {
  categoryDistribution,
  districtHotspots,
  INDIA_STATES,
  issuesForState,
  monthlyActivity,
  nationalCoverage,
  realWorldArticles,
  realWorldIssues,
  searchRealWorldIssues,
  stateCoverage,
  type RealWorldIssue,
} from '@/data/realWorld'
import { formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'

const RESEARCH_LABEL = 'Real-world research'

function severityTone(severity: RealWorldIssue['severity']) {
  return severity === 'Critical'
    ? 'danger'
    : severity === 'High'
      ? 'warning'
      : severity === 'Medium'
        ? 'info'
        : 'neutral'
}

export function usesRealData(mode: string) {
  return mode === 'real' || mode === 'combined'
}

/** Shared header strip: mode, record counts and research date. */
export function ResearchProvenance({
  count = realWorldIssues.length,
  articles = realWorldArticles.length,
  className,
}: {
  count?: number
  articles?: number
  className?: string
}) {
  const { dataMode } = useApp()
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-line bg-[#FBFCFE] px-3 py-2 text-2xs text-ink-muted',
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-medium text-ink">
        <Database size={12} className="text-accent" aria-hidden />
        {dataMode === 'combined' ? 'Combined view' : RESEARCH_LABEL}
      </span>
      <span>{formatNumber(count)} issue clusters</span>
      <span>{formatNumber(articles)} sourced articles</span>
      <span>Research snapshot {nationalCoverage.snapshot_date ?? 'unknown'}</span>
      {dataMode === 'combined' ? (
        <span className="text-warning">
          Synthetic and real-world counts are reported separately; they are never merged.
        </span>
      ) : null}
    </div>
  )
}

/** Ranked real-world issue records with traceable sources. */
export function RealWorldIssuesPanel({
  limit = 8,
  compact = false,
  title = 'Real-world issue records',
}: {
  limit?: number
  compact?: boolean
  title?: string
}) {
  const { dataMode, selectedState, setSelectedState } = useApp()
  const [category, setCategory] = useState('all')
  const [severity, setSeverity] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<RealWorldIssue | null>(null)

  const issues = useMemo(
    () =>
      searchRealWorldIssues(query, {
        state: selectedState || null,
        category: category === 'all' ? null : (category as never),
        severity: severity === 'all' ? null : (severity as never),
      }),
    [query, selectedState, category, severity],
  )

  if (!usesRealData(dataMode)) return null

  const stateOptions = [
    { value: '', label: 'All states' },
    ...stateCoverage
      .filter((row) => row.total_issues > 0)
      .map((row) => ({ value: row.state, label: `${row.state} (${row.total_issues})` })),
  ]

  return (
    <Card>
      <CardHeader
        title={title}
        subtitle="Each record is one underlying issue cluster. Source links open the original report."
        action={
          <Badge tone="outline">
            {formatNumber(issues.length)} {issues.length === 1 ? 'record' : 'records'}
          </Badge>
        }
      />
      <CardBody className="space-y-3">
        <div className={cn('grid gap-2', compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4')}>
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, district or description"
              className="h-8 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
            />
          </div>
          <Select value={selectedState} onChange={setSelectedState} options={stateOptions} size="sm" />
          <Select
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: 'All categories' },
              ...categoryDistribution().map((row) => ({
                value: row.category,
                label: `${row.category} (${row.count})`,
              })),
            ]}
            size="sm"
          />
          <Select
            value={severity}
            onChange={setSeverity}
            options={[
              { value: 'all', label: 'All severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ]}
            size="sm"
          />
        </div>

        {issues.length === 0 ? (
          <EmptyState title="No matching records" description="Change the state, category or search text." />
        ) : (
          <div className="divide-y divide-line">
            {issues.slice(0, limit).map((issue) => (
              <div key={issue.issue_id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-2xs text-ink-faint">{issue.issue_id}</span>
                  <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
                  <Badge tone="outline">{issue.issue_category}</Badge>
                  <Badge tone={issue.issue_status === 'Resolved' ? 'success' : 'neutral'}>
                    {issue.issue_status}
                  </Badge>
                  <Badge tone={issue.verification_status === 'Verified' ? 'accent' : 'warning'}>
                    {issue.verification_status}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(issue)}
                  className="mt-1 block text-left text-sm font-semibold text-ink hover:text-accent"
                >
                  {issue.issue_title}
                </button>
                <p className="mt-0.5 text-xs text-ink-muted">{issue.issue_description}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-ink-faint">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} aria-hidden />
                    {issue.state}
                    {issue.district ? ` · ${issue.district}` : ''}
                    {issue.city_or_locality ? ` · ${issue.city_or_locality}` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={11} aria-hidden />
                    {issue.publication_date ?? 'Date not verified'}
                  </span>
                  <span>{issue.source_name}</span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={11} aria-hidden />
                    Confidence {issue.confidence_level}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Source detail"
        description={selected?.issue_id}
        width="max-w-3xl"
        footer={<Button size="sm" onClick={() => setSelected(null)}>Close</Button>}
      >
        {selected ? (
          <div className="space-y-4 text-xs text-ink-muted">
            <div>
              <p className="text-sm font-semibold text-ink">{selected.issue_title}</p>
              <p className="mt-1">{selected.issue_description}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <SourceField label="Source name" value={selected.source_name} />
              <SourceField label="Source type" value={selected.source_type} />
              <SourceField label="Publication date" value={selected.publication_date ?? 'Not verified'} />
              <SourceField label="Research date" value={selected.research_timestamp.slice(0, 10)} />
              <SourceField label="Verification" value={selected.verification_status} />
              <SourceField label="Confidence" value={selected.confidence_level} />
              <SourceField label="Geographic precision" value={selected.geographic_precision} />
              <SourceField label="Severity score" value={`${selected.severity_score} / 100 (derived)`} />
            </div>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="font-semibold text-ink">Evidence summary</p>
              <p className="mt-1">{selected.evidence_summary}</p>
            </div>
            <div className="space-y-2">
              <a
                href={selected.source_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-accent hover:underline"
              >
                Open original source <ExternalLink size={12} aria-hidden />
              </a>
              {selected.additional_sources.map((source) => (
                <a
                  key={source.source_url}
                  href={source.source_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-1.5 text-accent hover:underline"
                >
                  {source.source_name} · additional source <ArrowUpRight size={12} aria-hidden />
                </a>
              ))}
            </div>
            <p className="text-2xs text-ink-faint">
              Only a concise factual summary is stored. The full article stays with the publisher.
            </p>
          </div>
        ) : null}
      </Modal>
    </Card>
  )
}

function SourceField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line p-2">
      <p className="text-2xs uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-0.5 font-medium text-ink">{value}</p>
    </div>
  )
}

/** Supporting articles with dates, sources and duplicate handling. */
export function RealWorldNewsPanel({ limit = 10 }: { limit?: number }) {
  const { dataMode, selectedState, setSelectedState } = useApp()
  const [sourceType, setSourceType] = useState('all')

  const articles = useMemo(() => {
    let list = realWorldArticles
    if (selectedState) list = list.filter((article) => article.state === selectedState)
    if (sourceType !== 'all') list = list.filter((article) => article.source_type === sourceType)
    return list
  }, [selectedState, sourceType])

  if (!usesRealData(dataMode)) return null

  return (
    <Card>
      <CardHeader
        title="Real-world supporting articles"
        subtitle="De-duplicated by URL. Several articles can support one issue cluster."
        action={<Badge tone="outline">{formatNumber(articles.length)} articles</Badge>}
      />
      <CardBody className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Select
            value={selectedState}
            onChange={setSelectedState}
            options={[
              { value: '', label: 'All states' },
              ...INDIA_STATES.filter((state) =>
                realWorldIssues.some((issue) => issue.state === state),
              ).map((state) => ({ value: state, label: state })),
            ]}
            size="sm"
          />
          <Select
            value={sourceType}
            onChange={setSourceType}
            options={[
              { value: 'all', label: 'News and official sources' },
              { value: 'News', label: 'News only' },
              { value: 'Official', label: 'Official only' },
            ]}
            size="sm"
          />
        </div>
        {articles.length === 0 ? (
          <EmptyState title="No articles" description="Change the state or source type." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-2 py-2">Issue</th>
                  <th className="px-2 py-2">Source</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Published</th>
                  <th className="px-2 py-2">Location</th>
                  <th className="px-2 py-2">Link</th>
                </tr>
              </thead>
              <tbody>
                {articles.slice(0, limit).map((article) => (
                  <tr key={article.article_id} className="border-b border-line last:border-0">
                    <td className="max-w-[280px] px-2 py-2">
                      <p className="truncate font-medium text-ink">{article.issue_title}</p>
                      <p className="text-2xs text-ink-faint">{article.issue_id}</p>
                    </td>
                    <td className="px-2 py-2 text-ink-muted">{article.source_name}</td>
                    <td className="px-2 py-2">
                      <Badge tone={article.source_type === 'Official' ? 'accent' : 'outline'}>
                        {article.source_type}
                      </Badge>
                    </td>
                    <td className="px-2 py-2 tabular-nums text-ink-muted">
                      {article.publication_date ?? '—'}
                    </td>
                    <td className="px-2 py-2 text-ink-muted">
                      {article.state}
                      {article.district ? ` · ${article.district}` : ''}
                    </td>
                    <td className="px-2 py-2">
                      <a
                        href={article.source_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-accent hover:underline"
                      >
                        Open <ExternalLink size={11} aria-hidden />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-2xs text-ink-faint">
          Article count is not an issue count. Duplicate links are removed automatically; duplicate
          issue candidates are flagged for review on the research coverage page.
        </p>
      </CardBody>
    </Card>
  )
}

/** State and district distribution without invented coordinates. */
export function RealWorldGeoPanel() {
  const { dataMode, selectedState, setSelectedState } = useApp()

  const rows = useMemo(
    () =>
      stateCoverage
        .filter((row) => row.total_issues > 0)
        .sort((a, b) => b.total_issues - a.total_issues),
    [],
  )
  const hotspots = useMemo(
    () =>
      districtHotspots.filter(
        (row) => !selectedState || row.state === selectedState,
      ),
    [selectedState],
  )
  const scoped = useMemo(() => issuesForState(selectedState || null), [selectedState])

  if (!usesRealData(dataMode)) return null

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader
          title="State-wise issue distribution"
          subtitle="Records are grouped by verified state. Drill down to district level."
          action={
            <Select
              value={selectedState}
              onChange={setSelectedState}
              options={[
                { value: '', label: 'All states' },
                ...rows.map((row) => ({ value: row.state, label: row.state })),
              ]}
              size="sm"
              className="w-[180px]"
            />
          }
        />
        <CardBody className="space-y-2">
          {rows.slice(0, 12).map((row) => (
            <button
              key={row.state}
              type="button"
              onClick={() => setSelectedState(selectedState === row.state ? '' : row.state)}
              className="block w-full rounded-md border border-line bg-[#FBFCFE] px-3 py-2 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
            >
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-ink">{row.state}</span>
                <span className="tabular-nums text-ink-muted">
                  {row.total_issues} issues · {row.districts} districts · {row.official_sources} official
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E9EFF6]">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.min(100, (row.total_issues / 20) * 100)}%` }}
                />
              </div>
            </button>
          ))}
          <p className="text-2xs text-ink-faint">
            {formatNumber(scoped.length)} records in the current state scope. District labels are
            only shown when the source supports them.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="District hotspots"
          subtitle="Districts with more than one issue cluster."
          action={<Badge tone="outline">{hotspots.length} districts</Badge>}
        />
        <CardBody>
          {hotspots.length === 0 ? (
            <EmptyState title="No multi-issue district" description="Every district has one recorded issue." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-2 py-2">District</th>
                    <th className="px-2 py-2">State</th>
                    <th className="px-2 py-2">Issues</th>
                    <th className="px-2 py-2">Critical</th>
                    <th className="px-2 py-2">Top category</th>
                  </tr>
                </thead>
                <tbody>
                  {hotspots.slice(0, 12).map((row) => (
                    <tr key={`${row.state}-${row.district}`} className="border-b border-line last:border-0">
                      <td className="px-2 py-2 font-medium text-ink">{row.district}</td>
                      <td className="px-2 py-2 text-ink-muted">{row.state}</td>
                      <td className="px-2 py-2 tabular-nums text-ink">{row.issues}</td>
                      <td className="px-2 py-2 tabular-nums text-ink-muted">{row.critical}</td>
                      <td className="px-2 py-2 text-ink-muted">{row.top_category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-2xs text-ink-faint">
            No exact incident coordinates are invented. Where only district data exists, the map
            layer stays at district precision.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}

/** Monthly publication volumes from the research snapshot. */
export function RealWorldTrendPanel() {
  const { dataMode } = useApp()
  const data = useMemo(() => monthlyActivity(12), [])
  if (!usesRealData(dataMode)) return null

  return (
    <Card>
      <CardHeader
        title="Real-world reporting trend"
        subtitle="Issue clusters by publication month in the research snapshot."
        action={<Badge tone="outline">{formatNumber(realWorldIssues.length)} records</Badge>}
      />
      <CardBody>
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0F766E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-3 text-2xs text-ink-faint">
          This is the monthly spread of researched records, not a live feed. Reporting volume is not
          a measure of incident severity.
        </p>
      </CardBody>
    </Card>
  )
}

/** Three-state comparison from the research snapshot. */
export function RealWorldStateComparePanel() {
  const { dataMode } = useApp()
  const [first, setFirst] = useState('Rajasthan')
  const [second, setSecond] = useState('Kerala')
  const [third, setThird] = useState('West Bengal')
  if (!usesRealData(dataMode)) return null

  const options = stateCoverage
    .filter((row) => row.total_issues > 0)
    .map((row) => ({ value: row.state, label: row.state }))
  const rows = [first, second, third]
    .filter(Boolean)
    .map((state) => stateCoverage.find((row) => row.state === state))
    .filter((row): row is NonNullable<typeof row> => Boolean(row))

  return (
    <Card>
      <CardHeader
        title="State comparison"
        subtitle="Comparable research metrics per state."
        action={<Badge tone="outline">{rows.length} states</Badge>}
      />
      <CardBody className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-3">
          <Select value={first} onChange={setFirst} options={options} size="sm" />
          <Select value={second} onChange={setSecond} options={options} size="sm" />
          <Select value={third} onChange={setThird} options={options} size="sm" />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                <th className="px-2 py-2">State</th>
                <th className="px-2 py-2">Issues</th>
                <th className="px-2 py-2">Verified</th>
                <th className="px-2 py-2">Districts</th>
                <th className="px-2 py-2">Official sources</th>
                <th className="px-2 py-2">Categories</th>
                <th className="px-2 py-2">Critical</th>
                <th className="px-2 py-2">Coverage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.state} className="border-b border-line last:border-0">
                  <td className="px-2 py-2 font-medium text-ink">{row.state}</td>
                  <td className="px-2 py-2 tabular-nums text-ink">{row.total_issues}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.verified_issues}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.districts}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.official_sources}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.category_count}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.critical_count}</td>
                  <td className="px-2 py-2">
                    <Badge tone={row.status === 'Target Reached' ? 'success' : row.status === 'Needs Verification' ? 'warning' : 'outline'}>
                      {row.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  )
}

interface QueryResult {
  answer: string
  rows: Record<string, string | number>[]
  columns: { key: string; label: string }[]
}

const SUGGESTED = [
  'What are the top 20 civic issues in Rajasthan?',
  'Which states have the highest number of reported water issues?',
  'Show electricity-related issues in Maharashtra.',
  'Compare healthcare issues in Kerala and Karnataka.',
  'Which states have the most recent infrastructure concerns?',
  'Show issues reported in the last 90 days.',
  'Which districts have multiple reports concerning the same issue?',
  'Show all verified issues across India.',
  'Which states have the lowest research coverage?',
]

function detectState(question: string): string | null {
  return INDIA_STATES.find((state) => question.toLowerCase().includes(state.toLowerCase())) ?? null
}

/** Deterministic real-world query answers. No generated conclusions. */
export function RealWorldQueryPanel() {
  const { dataMode } = useApp()
  const [input, setInput] = useState('')
  const [result, setResult] = useState<QueryResult | null>(null)

  const runQuery = (question: string) => {
    const text = question.trim()
    if (!text) return
    const lower = text.toLowerCase()
    const state = detectState(text)
    const topMatch = lower.match(/top\s+(\d+)/)
    const topN = topMatch ? Number(topMatch[1]) : 10
    const categoryHit = categoryDistribution().find((row) =>
      lower.includes(row.category.toLowerCase().split(' ')[0]),
    )
    const daysMatch = lower.match(/(\d+)\s*days/)

    if (lower.includes('lowest research coverage')) {
      const rows = [...stateCoverage]
        .sort((a, b) => a.verified_issues - b.verified_issues)
        .map((row) => ({
          state: row.state,
          issues: row.total_issues,
          verified: row.verified_issues,
          status: row.status,
        }))
      setResult({
        answer: `States ranked by verified issue count. ${rows.filter((row) => row.verified < 12).length} of 28 states are below the 12-record minimum.`,
        rows,
        columns: [
          { key: 'state', label: 'State' },
          { key: 'issues', label: 'Issues' },
          { key: 'verified', label: 'Verified' },
          { key: 'status', label: 'Status' },
        ],
      })
      return
    }

    if (lower.includes('district') && (lower.includes('multiple') || lower.includes('same issue'))) {
      const rows = districtHotspots
        .filter((row) => row.issues > 1)
        .map((row) => ({
          district: row.district,
          state: row.state,
          issues: row.issues,
          critical: row.critical,
          category: row.top_category,
        }))
      setResult({
        answer: `${rows.length} districts carry more than one issue cluster.`,
        rows,
        columns: [
          { key: 'district', label: 'District' },
          { key: 'state', label: 'State' },
          { key: 'issues', label: 'Issues' },
          { key: 'critical', label: 'Critical' },
          { key: 'category', label: 'Top category' },
        ],
      })
      return
    }

    if (lower.includes('compare')) {
      const mentioned = INDIA_STATES.filter((name) =>
        lower.includes(name.toLowerCase()),
      )
      const comparedCategory = categoryHit?.category ?? 'Healthcare'
      const rows = mentioned.map((name) => {
        const issues = issuesForState(name).filter(
          (issue) => issue.issue_category === comparedCategory,
        )
        return {
          state: name,
          category: comparedCategory,
          issues: issues.length,
          critical: issues.filter((issue) => issue.severity === 'Critical').length,
          latest:
            issues
              .map((issue) => issue.latest_update_date)
              .filter((value): value is string => Boolean(value))
              .sort()
              .slice(-1)[0] ?? '—',
        }
      })
      setResult({
        answer: rows.length
          ? `${comparedCategory} issue clusters compared across ${rows.map((row) => row.state).join(' and ')}.`
          : 'Name at least two states in the question.',
        rows,
        columns: [
          { key: 'state', label: 'State' },
          { key: 'category', label: 'Category' },
          { key: 'issues', label: 'Issues' },
          { key: 'critical', label: 'Critical' },
          { key: 'latest', label: 'Latest update' },
        ],
      })
      return
    }

    if (lower.includes('highest') && categoryHit && !state) {
      const rows = stateCoverage
        .map((row) => {
          const list = issuesForState(row.state).filter(
            (issue) => issue.issue_category === categoryHit.category,
          )
          return {
            state: row.state,
            issues: list.length,
            verified: list.filter((issue) => issue.verification_status === 'Verified').length,
          }
        })
        .filter((row) => row.issues > 0)
        .sort((a, b) => b.issues - a.issues)
      setResult({
        answer: `${rows.length} states have at least one ${categoryHit.category} issue cluster.`,
        rows,
        columns: [
          { key: 'state', label: 'State' },
          { key: 'issues', label: 'Issues' },
          { key: 'verified', label: 'Verified' },
        ],
      })
      return
    }

    if (lower.includes('verified')) {
      const list = realWorldIssues.filter((issue) => issue.verification_status === 'Verified')
      setResult({
        answer: `${list.length} verified issue clusters across ${new Set(list.map((issue) => issue.state)).size} states.`,
        rows: list.slice(0, 40).map((issue) => ({
          issue: issue.issue_title,
          state: issue.state,
          category: issue.issue_category,
          severity: issue.severity,
        })),
        columns: [
          { key: 'issue', label: 'Issue' },
          { key: 'state', label: 'State' },
          { key: 'category', label: 'Category' },
          { key: 'severity', label: 'Severity' },
        ],
      })
      return
    }

    const days = daysMatch ? Number(daysMatch[1]) : lower.includes('recent') ? 90 : null
    const list = searchRealWorldIssues('', {
      state,
      category: categoryHit?.category ?? null,
      days,
    }).slice(0, Math.min(topN, 40))

    setResult({
      answer: `${list.length} records match this query${state ? ` in ${state}` : ''}${categoryHit ? ` for ${categoryHit.category}` : ''}${days ? ` within ${days} days` : ''}.`,
      rows: list.map((issue) => ({
        issue: issue.issue_title,
        state: issue.state,
        district: issue.district ?? '—',
        category: issue.issue_category,
        severity: issue.severity,
        updated: issue.latest_update_date ?? '—',
      })),
      columns: [
        { key: 'issue', label: 'Issue' },
        { key: 'state', label: 'State' },
        { key: 'district', label: 'District' },
        { key: 'category', label: 'Category' },
        { key: 'severity', label: 'Severity' },
        { key: 'updated', label: 'Latest update' },
      ],
    })
  }

  if (!usesRealData(dataMode)) return null

  return (
    <Card>
      <CardHeader
        title="Real-world research queries"
        subtitle="Answers are calculated from the sourced dataset. Empty results stay empty."
        action={<Badge tone="outline">{formatNumber(realWorldIssues.length)} records</Badge>}
      />
      <CardBody className="space-y-3">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') runQuery(input)
            }}
            placeholder="Ask about states, categories, districts or recent issues"
            className="h-9 flex-1 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent"
          />
          <Button size="sm" icon={<Search size={14} />} onClick={() => runQuery(input)} disabled={!input.trim()}>
            Run
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => {
                setInput(question)
                runQuery(question)
              }}
              className="rounded-full border border-line bg-white px-2.5 py-1 text-2xs text-ink-muted transition-colors hover:border-accent hover:text-accent"
            >
              {question}
            </button>
          ))}
        </div>

        {result ? (
          <div className="space-y-3">
            <p className="rounded-md border border-line bg-[#FBFCFE] p-3 text-sm text-ink">{result.answer}</p>
            {result.rows.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      {result.columns.map((column) => (
                        <th key={column.key} className="px-2 py-2">{column.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.slice(0, 20).map((row, index) => (
                      <tr key={index} className="border-b border-line last:border-0">
                        {result.columns.map((column) => (
                          <td key={column.key} className="px-2 py-2 text-ink-muted">
                            {String(row[column.key] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No records match" description="Try another state, category or period." />
            )}
            <p className="text-2xs text-ink-faint">
              Answers are filtering and counting operations over {formatNumber(realWorldIssues.length)} sourced
              records. Nothing is generated or estimated.
            </p>
          </div>
        ) : null}
      </CardBody>
    </Card>
  )
}

/** Small KPI strip used by the coverage page. */
export function NationalCoverageKpis() {
  const { dataMode } = useApp()
  if (!usesRealData(dataMode)) return null
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label="Issues researched"
        value={formatNumber(nationalCoverage.total_issues)}
        icon={<Database size={16} />}
        tone="accent"
        tooltip="Distinct issue clusters in the real-world snapshot."
        footnote="Excludes the synthetic dataset."
      />
      <KpiCard
        label="Verified clusters"
        value={formatNumber(nationalCoverage.verified_issues)}
        icon={<ShieldCheck size={16} />}
        tone="info"
        tooltip="Records with a working source link and sufficient evidence."
        footnote={`${nationalCoverage.pending_issues} await verification.`}
      />
      <KpiCard
        label="Supporting articles"
        value={formatNumber(nationalCoverage.supporting_articles)}
        icon={<ExternalLink size={16} />}
        tone="warning"
        tooltip="Unique source URLs across all records."
        footnote="Article count is not an issue count."
      />
      <KpiCard
        label="States researched"
        value={`${nationalCoverage.states_researched} / 28`}
        icon={<MapPin size={16} />}
        tone="success"
        tooltip="States with at least one researched record."
        footnote={`${nationalCoverage.states_at_minimum} states meet the 12-record minimum.`}
      />
    </div>
  )
}
