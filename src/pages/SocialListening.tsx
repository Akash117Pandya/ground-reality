import { useEffect, useMemo, useState } from 'react'
import {
  Download,
  MessageSquare,
  Search,
  TrendingUp,
  Users,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { activityRecords } from '@/data/activity'

import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import {
  buildClusters,
  buildDiscussions,
  buildDuplicateCandidates,
  buildEmerging,
  buildKeywords,
  buildMapPoints,
  buildSources,
  buildTopics,
  discussionRecords,
  type DiscussionCluster,
  type DuplicateCandidate,
  type SocialDiscussion,
  type SocialTopic,
} from '@/utils/socialListening'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { formatDateTime, formatNumber } from '@/utils/format'
import { runAgentSimulation } from '@/utils/agentCenter'
import type { AgentExecution, AgentInsight } from '@/utils/agentCenter'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { HotspotMap } from '@/components/dashboard/HotspotMap'


const SENTIMENT_COLORS: Record<string, string> = {
  positive: '#1F9D63',
  negative: '#B23C39',
  neutral: '#64748B',
  mixed: '#C99A2E',
}

export default function SocialListening() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const rawRecords = useMemo(
    () => discussionRecords(activityRecords, selectedConstituencyId, { startKey: range.startKey, endKey: range.endKey }),
    [selectedConstituencyId, range.startKey, range.endKey],
  )
  const discussions = useMemo(() => buildDiscussions(rawRecords), [rawRecords])
  const topics = useMemo(() => buildTopics(discussions), [discussions])
  const clusters = useMemo(() => buildClusters(discussions), [discussions])
  const keywords = useMemo(() => buildKeywords(discussions), [discussions])
  const emerging = useMemo(() => buildEmerging(discussions, selectedConstituencyId), [discussions, selectedConstituencyId])
  const duplicates = useMemo(() => buildDuplicateCandidates(discussions), [discussions])
  const mapPoints = useMemo(() => buildMapPoints(rawRecords), [rawRecords])
  const sources = useMemo(() => buildSources(activityRecords.filter((record) => {
    const byConstituency = selectedConstituencyId ? record.constituency_id === selectedConstituencyId : true
    const key = record.timestamp.slice(0, 10)
    return byConstituency && key >= range.startKey && key <= range.endKey
  })), [selectedConstituencyId, range.startKey, range.endKey])

  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sentimentFilter, setSentimentFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<'newest' | 'oldest' | 'engagement'>('newest')
  const [selectedDiscussion, setSelectedDiscussion] = useState<SocialDiscussion | null>(null)
  const [selectedTopic, setSelectedTopic] = useState<SocialTopic | null>(null)
  const [selectedCluster, setSelectedCluster] = useState<DiscussionCluster | null>(null)
  const [duplicateCandidate, setDuplicateCandidate] = useState<DuplicateCandidate | null>(null)
  const [agentRunning, setAgentRunning] = useState(false)

  const [executions, setExecutions] = useLocalStorage<AgentExecution[]>('cp.agentExecutions', [])
  const [insights, setInsights] = useLocalStorage<AgentInsight[]>('cp.agentInsights', [])
  const [, setActivityEvents] = useLocalStorage<any[]>('cp.agentActivity', [])

  const pageSize = 8

  const filteredDiscussions = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = discussions.filter((discussion) => {
      if (sourceFilter !== 'all' && discussion.source_id !== sourceFilter) return false
      if (categoryFilter !== 'all' && discussion.issue_category !== categoryFilter) return false
      if (sentimentFilter !== 'all' && discussion.sentiment !== sentimentFilter) return false
      if (query) {
        const haystack = `${discussion.content} ${discussion.referenced_location} ${discussion.issue_category}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
    const sorted = filtered.slice().sort((a, b) => {
      if (sort === 'oldest') return a.publication_date.localeCompare(b.publication_date)
      if (sort === 'engagement') {
        const left = a.engagement_metrics.likes + a.engagement_metrics.comments + a.engagement_metrics.shares
        const right = b.engagement_metrics.likes + b.engagement_metrics.comments + b.engagement_metrics.shares
        return right - left
      }
      return b.publication_date.localeCompare(a.publication_date)
    })
    return sorted
  }, [discussions, search, sourceFilter, categoryFilter, sentimentFilter, sort])

  const totalPages = Math.max(1, Math.ceil(filteredDiscussions.length / pageSize))
  const pagedDiscussions = filteredDiscussions.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage(1)
  }, [search, sourceFilter, categoryFilter, sentimentFilter, sort])

  const uniqueClusters = clusters.length
  const negativeCount = discussions.filter((discussion) => discussion.sentiment === 'negative').length
  const positiveCount = discussions.filter((discussion) => discussion.sentiment === 'positive').length
  const trendingCount = topics.filter((topic) => topic.discussion_count >= 3).length
  const emergingCount = emerging.length

  const sentimentByCategory = useMemo(() => {
    const groups = new Map<string, Record<string, number>>()
    for (const discussion of discussions) {
      const row = groups.get(discussion.issue_category) ?? { positive: 0, negative: 0, neutral: 0, mixed: 0 }
      row[discussion.sentiment] += 1
      groups.set(discussion.issue_category, row)
    }
    return Array.from(groups.entries()).map(([category, values]) => ({ category, ...values }))
  }, [discussions])

  const sentimentOverTime = useMemo(() => {
    const buckets = new Map<string, Record<string, number>>()
    for (const discussion of discussions) {
      const key = discussion.publication_date.slice(0, 10)
      const row = buckets.get(key) ?? { positive: 0, negative: 0, neutral: 0, mixed: 0 }
      row[discussion.sentiment] += 1
      buckets.set(key, row)
    }
    return Array.from(buckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, values]) => ({ date: date.slice(5), ...values }))
  }, [discussions])

  const sentimentPie = [
    { name: 'Positive', value: positiveCount },
    { name: 'Negative', value: negativeCount },
    { name: 'Neutral', value: discussions.filter((discussion) => discussion.sentiment === 'neutral').length },
    { name: 'Mixed', value: discussions.filter((discussion) => discussion.sentiment === 'mixed').length },
  ].filter((item) => item.value > 0)

  const geographicSentiment = useMemo(() => {
    const groups = new Map<string, Record<string, number>>()
    for (const discussion of discussions) {
      const row = groups.get(discussion.referenced_location) ?? { positive: 0, negative: 0, neutral: 0, mixed: 0 }
      row[discussion.sentiment] += 1
      groups.set(discussion.referenced_location, row)
    }
    return Array.from(groups.entries()).map(([location, values]) => ({
      location,
      positive: values.positive ?? 0,
      negative: values.negative ?? 0,
      neutral: values.neutral ?? 0,
      mixed: values.mixed ?? 0,
    }))
  }, [discussions])

  const runSocialAgent = async () => {
    setAgentRunning(true)
    const result = runAgentSimulation('social', rawRecords, selectedConstituencyId)
    await new Promise((resolve) => window.setTimeout(resolve, result.durationMs))
    setExecutions((previous) => [
      {
        execution_id: `EXEC-${Date.now()}-social`,
        agent_id: 'social',
        task_id: `TASK-SOCIAL-${Date.now()}`,
        status: 'completed',
        records_processed: result.recordsProcessed,
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        duration_ms: result.durationMs,
        output_refs: result.insights.map((insight) => insight.insight_id),
      },
      ...previous,
    ])
    setInsights((previous) => [...result.insights, ...previous])
    setActivityEvents((previous) => [
      {
        event_id: `EVT-${Date.now()}-social`,
        timestamp: new Date().toISOString(),
        agent_id: 'social',
        action: `Social Listening Agent completed analysis of ${result.recordsProcessed} records.`,
        status: 'completed',
        task_id: `TASK-SOCIAL-${Date.now()}`,
      },
      ...previous,
    ])
    setAgentRunning(false)
  }

  const exportCsv = () => {
    const header = ['discussion_id', 'source', 'content', 'publication_date', 'issue_category', 'sentiment', 'location', 'likes', 'comments', 'shares']
    const rows = filteredDiscussions.map((discussion) => [
      discussion.discussion_id,
      discussion.source_id,
      `"${discussion.content.replace(/"/g, '""')}"`,
      discussion.publication_date,
      discussion.issue_category,
      discussion.sentiment,
      discussion.referenced_location,
      discussion.engagement_metrics.likes,
      discussion.engagement_metrics.comments,
      discussion.engagement_metrics.shares,
    ])
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'constituency-pulse-social-listening.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const socialExecutions = executions.filter((execution) => execution.agent_id === 'social')
  const socialInsights = insights.filter((insight) => insight.agent_id === 'social')

  return (
    <div className="space-y-5">
      <PageHeader
        title="Social Listening"
        description="Understand public discussions, discover recurring concerns and identify emerging constituency-level issues."
        eyebrow={
          <>
            <Badge tone="outline">Intelligence</Badge>
            <Badge tone="accent">Core module · Stage 2</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportCsv}>
              Export report
            </Button>
            <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runSocialAgent} disabled={agentRunning}>
              {agentRunning ? 'Running...' : 'Run Social Agent'}
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <MessageSquare size={11} className="text-accent" />
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <TrendingUp size={11} className="text-ink-faint" />
              Period: {range.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <Users size={11} className="text-ink-faint" />
              {formatNumber(discussions.length)} discussions
            </span>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Discussion Records" value={formatNumber(discussions.length)} icon={<MessageSquare size={16} />} tone="accent" tooltip="Raw social discussion records in scope." footnote="Individual public discussion records." />
        <KpiCard label="Unique Discussion Clusters" value={formatNumber(uniqueClusters)} icon={<Users size={16} />} tone="info" tooltip="Distinct issue clusters represented by discussions." footnote="Deduplicated by issue cluster." />
        <KpiCard label="Negative Sentiment Records" value={formatNumber(negativeCount)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Discussions classified as negative." footnote="Sentiment is an analytical label." />
        <KpiCard label="Positive Sentiment Records" value={formatNumber(positiveCount)} icon={<TrendingUp size={16} />} tone="success" tooltip="Discussions classified as positive." footnote="Sentiment is an analytical label." />
        <KpiCard label="Trending Topics" value={formatNumber(trendingCount)} icon={<TrendingUp size={16} />} tone="warning" tooltip="Topics with at least three discussion records." footnote="Calculated from the selected dataset." />
        <KpiCard label="Emerging Concerns" value={formatNumber(emergingCount)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Topics with unusual recent growth." footnote="Based on historical baselines." />
      </div>

      <Card>
        <CardHeader title="Public Discussion Feed" subtitle="Searchable and filterable social discussion records." />
        <CardBody className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search discussions, locations or categories"
                className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <Select value={sourceFilter} onChange={setSourceFilter} options={[{ value: 'all', label: 'All sources' }, ...Array.from(new Set(discussions.map((item) => item.source_id))).map((source) => ({ value: source, label: source }))]} size="sm" />
            <Select value={categoryFilter} onChange={setCategoryFilter} options={[{ value: 'all', label: 'All categories' }, ...Array.from(new Set(discussions.map((item) => item.issue_category))).map((category) => ({ value: category, label: category }))]} size="sm" />
            <Select value={sentimentFilter} onChange={setSentimentFilter} options={[{ value: 'all', label: 'All sentiments' }, { value: 'positive', label: 'Positive' }, { value: 'negative', label: 'Negative' }, { value: 'neutral', label: 'Neutral' }, { value: 'mixed', label: 'Mixed' }]} size="sm" />
            <Select value={sort} onChange={(value) => setSort(value as 'newest' | 'oldest' | 'engagement')} options={[{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'engagement', label: 'Highest engagement' }]} size="sm" />
          </div>
          {pagedDiscussions.length === 0 ? (
            <EmptyState title="No discussions found" description="Adjust the filters or date range to see discussion records." />
          ) : (
            <div className="space-y-2">
              {pagedDiscussions.map((discussion) => (
                <button
                  key={discussion.discussion_id}
                  type="button"
                  onClick={() => setSelectedDiscussion(discussion)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink">{discussion.source_id}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-ink">{discussion.content}</p>
                      <p className="mt-1 text-2xs text-ink-muted">
                        {discussion.issue_category} · {discussion.referenced_location} · {formatDateTime(discussion.publication_date)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={discussion.sentiment === 'negative' ? 'danger' : discussion.sentiment === 'positive' ? 'success' : 'neutral'}>
                        {discussion.sentiment}
                      </Badge>
                      <span className="text-2xs text-ink-faint">
                        {discussion.engagement_metrics.likes + discussion.engagement_metrics.comments + discussion.engagement_metrics.shares} engagement
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>Previous</Button>
              <Button size="sm" variant="secondary" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page === totalPages}>Next</Button>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Trending Public Concerns" subtitle="Most frequently discussed topics in the selected period." />
          <CardBody className="space-y-2">
            {topics.length === 0 ? (
              <EmptyState title="No topics" description="No discussion records match the current filters." />
            ) : (
              topics.slice(0, 8).map((topic) => (
                <button
                  key={topic.topic_id}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{topic.topic_name}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{topic.keywords.join(', ')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums text-ink">{formatNumber(topic.discussion_count)}</p>
                      <p className="text-2xs text-ink-muted">{topic.growth_percent >= 0 ? '+' : ''}{topic.growth_percent}% growth</p>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-2xs text-ink-muted">
                    <span>Unique clusters: {formatNumber(topic.unique_cluster_count)}</span>
                    <span>Share: {discussions.length ? ((topic.discussion_count / discussions.length) * 100).toFixed(1) : 0}%</span>
                    <span>Leading location: {topic.leading_location}</span>
                  </div>
                </button>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Sentiment Analysis" subtitle="Deterministic sentiment labels from discussion text." />
          <CardBody>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sentimentPie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
                      {sentimentPie.map((entry) => (
                        <Cell key={entry.name} fill={SENTIMENT_COLORS[entry.name.toLowerCase()] ?? '#64748B'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {sentimentPie.map((item) => (
                  <div key={item.name} className="flex items-center justify-between rounded-md border border-line bg-[#FBFCFE] px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-2 text-ink">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: SENTIMENT_COLORS[item.name.toLowerCase()] }} />
                      {item.name}
                    </span>
                    <span className="font-semibold tabular-nums text-ink">{formatNumber(item.value)}</span>
                  </div>
                ))}
                <p className="text-2xs leading-4 text-ink-faint">
                  Sentiment is classified from keyword patterns and resolution state. It is an analytical label, not a measure of actual issue severity.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Sentiment by Issue Category" subtitle="Category-level sentiment split." />
          <CardBody className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sentimentByCategory} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={55} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="positive" stackId="a" fill={SENTIMENT_COLORS.positive} />
                <Bar dataKey="negative" stackId="a" fill={SENTIMENT_COLORS.negative} />
                <Bar dataKey="neutral" stackId="a" fill={SENTIMENT_COLORS.neutral} />
                <Bar dataKey="mixed" stackId="a" fill={SENTIMENT_COLORS.mixed} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Sentiment Over Time" subtitle="Daily sentiment movement across the selected period." />
          <CardBody className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sentimentOverTime} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="positive" stroke={SENTIMENT_COLORS.positive} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="negative" stroke={SENTIMENT_COLORS.negative} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="neutral" stroke={SENTIMENT_COLORS.neutral} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="mixed" stroke={SENTIMENT_COLORS.mixed} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Keyword Intelligence" subtitle="Frequently occurring words and phrases in discussions." />
          <CardBody className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {keywords.slice(0, 18).map((keyword) => (
                <span key={keyword.keyword} className="inline-flex items-center gap-1 rounded-full border border-line bg-[#F8FAFC] px-2.5 py-1 text-xs text-ink">
                  {keyword.keyword}
                  <span className="tabular-nums text-ink-faint">{keyword.count}</span>
                </span>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Keyword</th>
                    <th className="px-3 py-2">Frequency</th>
                    <th className="px-3 py-2">Categories</th>
                    <th className="px-3 py-2">Related</th>
                  </tr>
                </thead>
                <tbody>
                  {keywords.slice(0, 12).map((keyword) => (
                    <tr key={keyword.keyword} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-medium text-ink">{keyword.keyword}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(keyword.count)}</td>
                      <td className="px-3 py-2 text-ink-muted">{keyword.categories.join(', ')}</td>
                      <td className="px-3 py-2 text-ink-muted">{keyword.related.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Discussion Topic Clusters" subtitle="Grouped discussions with shared themes." />
          <CardBody className="space-y-2">
            {clusters.length === 0 ? (
              <EmptyState title="No clusters" description="No discussion records match the current filters." />
            ) : (
              clusters.slice(0, 8).map((cluster) => (
                <button
                  key={cluster.cluster_id}
                  type="button"
                  onClick={() => setSelectedCluster(cluster)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{cluster.cluster_name}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{cluster.keywords.slice(0, 5).join(', ')}</p>
                    </div>
                    <Badge tone={cluster.leading_sentiment === 'negative' ? 'danger' : cluster.leading_sentiment === 'positive' ? 'success' : 'neutral'}>
                      {cluster.leading_sentiment}
                    </Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-2xs text-ink-muted">
                    <span>Records: {formatNumber(cluster.discussion_ids.length)}</span>
                    <span>Locations: {cluster.geographic_distribution.length}</span>
                    <span>Updated: {formatDateTime(cluster.last_updated)}</span>
                  </div>
                </button>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Emerging Discussion Detection" subtitle="Topics with unusual recent growth against a historical baseline." />
        <CardBody>
          {emerging.length === 0 ? (
            <EmptyState title="No emerging topics" description="No topic shows unusual growth for the current filters." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Topic</th>
                    <th className="px-3 py-2">Current volume</th>
                    <th className="px-3 py-2">Baseline volume</th>
                    <th className="px-3 py-2">Change</th>
                    <th className="px-3 py-2">Supporting records</th>
                  </tr>
                </thead>
                <tbody>
                  {emerging.map((item) => (
                    <tr key={item.topic} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-medium text-ink">{item.topic}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(item.current_volume)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(item.baseline_volume)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{item.percentage_change >= 0 ? '+' : ''}{item.percentage_change}%</td>
                      <td className="px-3 py-2 text-ink-muted">{item.supporting_ids.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Geographic Social Intelligence" subtitle="Where discussions are referenced in the selected period." />
          <CardBody>
            <HotspotMap points={mapPoints} selectedCategory={null} />
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-xs font-semibold text-ink">Top discussion locations</p>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {geographicSentiment.slice(0, 5).map((item) => (
                    <li key={item.location} className="flex items-center justify-between gap-3">
                      <span>{item.location}</span>
                      <span className="tabular-nums text-ink">{formatNumber(item.positive + item.negative + item.neutral + item.mixed)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-xs font-semibold text-ink">Sentiment by location</p>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {geographicSentiment.slice(0, 5).map((item) => (
                    <li key={item.location} className="flex items-center justify-between gap-3">
                      <span>{item.location}</span>
                      <span>Neg {item.negative} · Pos {item.positive}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Source Distribution" subtitle="Records, clusters and sentiment by source category." />
          <CardBody className="space-y-2">
            {sources.length === 0 ? (
              <EmptyState title="No sources" description="No records match the current filters." />
            ) : (
              sources.map((source) => (
                <div key={source.source} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{source.source}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{source.categories.join(', ')}</p>
                    </div>
                    <Badge tone="outline">{source.reliability} reliability</Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-2xs text-ink-muted">
                    <span>Records: {formatNumber(source.records)}</span>
                    <span>Clusters: {formatNumber(source.clusters)}</span>
                    <span>Neg/Pos: {source.sentiment.negative}/{source.sentiment.positive}</span>
                  </div>
                </div>
              ))
            )}
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sources} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="source" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-25} textAnchor="end" height={55} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="records" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Duplicate and Related Discussion Detection" subtitle="Candidate groups for review. Source records are never deleted automatically." />
        <CardBody>
          {duplicates.length === 0 ? (
            <EmptyState title="No duplicate candidates" description="No discussion pairs exceed the similarity threshold." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Primary</th>
                    <th className="px-3 py-2">Candidate</th>
                    <th className="px-3 py-2">Similarity</th>
                    <th className="px-3 py-2">Location comparison</th>
                    <th className="px-3 py-2">Reason</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {duplicates.slice(0, 12).map((candidate) => (
                    <tr key={`${candidate.primary_id}-${candidate.candidate_id}`} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{candidate.primary_id}</td>
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{candidate.candidate_id}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{Math.round(candidate.similarity_score * 100)}%</td>
                      <td className="px-3 py-2 text-ink-muted">{candidate.location_comparison}</td>
                      <td className="px-3 py-2 text-ink-muted">{candidate.detection_reason}</td>
                      <td className="px-3 py-2">
                        <Button size="sm" variant="ghost" onClick={() => setDuplicateCandidate(candidate)}>Review</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Social Listening Agent Integration" subtitle="Reuse the existing Social Listening Agent and execution history." />
        <CardBody className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm text-ink-muted">
              The agent analyzes the current synthetic social discussion dataset for the selected constituency and period.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runSocialAgent} disabled={agentRunning}>
                {agentRunning ? 'Running...' : 'Run Social Agent'}
              </Button>
              <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => setExecutions((previous) => previous)}>
                Refresh history
              </Button>
            </div>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
              <p className="font-semibold text-ink">Recent executions</p>
              {socialExecutions.length === 0 ? (
                <p className="mt-2">No Social Listening Agent executions recorded yet.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {socialExecutions.slice(0, 5).map((execution) => (
                    <li key={execution.execution_id} className="flex items-center justify-between gap-3">
                      <span className="font-mono text-2xs text-ink">{execution.execution_id}</span>
                      <span>{formatDateTime(execution.completed_at)}</span>
                      <span>{formatNumber(execution.records_processed)} records</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Generated insights</p>
            {socialInsights.length === 0 ? (
              <EmptyState title="No agent insights" description="Run the Social Listening Agent to generate insights." />
            ) : (
              socialInsights.slice(0, 5).map((insight) => (
                <div key={insight.insight_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <p className="text-sm font-semibold text-ink">{insight.headline}</p>
                  <p className="mt-1 text-xs text-ink-muted">{insight.description}</p>
                  <p className="mt-1 text-2xs text-ink-faint">{insight.insight_id} · {formatDateTime(insight.generated_at)}</p>
                </div>
              ))
            )}
          </div>
        </CardBody>
      </Card>

      <Modal open={Boolean(selectedDiscussion)} onClose={() => setSelectedDiscussion(null)} title="Discussion detail" description={selectedDiscussion?.discussion_id} width="max-w-3xl" footer={<Button size="sm" onClick={() => setSelectedDiscussion(null)}>Close</Button>}>
        {selectedDiscussion && (
          <div className="space-y-4">
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-sm text-ink">{selectedDiscussion.content}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Source</p>
                <p className="mt-1 font-semibold text-ink">{selectedDiscussion.source_id}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Published</p>
                <p className="mt-1 font-semibold text-ink">{formatDateTime(selectedDiscussion.publication_date)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Category</p>
                <p className="mt-1 font-semibold text-ink">{selectedDiscussion.issue_category}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Sentiment</p>
                <p className="mt-1 font-semibold text-ink">{selectedDiscussion.sentiment} ({Math.round(selectedDiscussion.sentiment_confidence * 100)}%)</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Referenced location</p>
                <p className="mt-1 font-semibold text-ink">{selectedDiscussion.referenced_location}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Engagement</p>
                <p className="mt-1 font-semibold text-ink">{selectedDiscussion.engagement_metrics.likes} likes · {selectedDiscussion.engagement_metrics.comments} comments · {selectedDiscussion.engagement_metrics.shares} shares</p>
              </div>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Related discussion cluster</p>
              <p className="mt-1 text-xs text-ink-muted">{selectedDiscussion.cluster_id}</p>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Related issue records</p>
              <p className="mt-1 text-xs text-ink-muted">{selectedDiscussion.cluster_id}</p>
              <Button size="sm" variant="ghost" className="mt-2" onClick={() => window.location.assign('/issue-intelligence')}>
                Open Issue Intelligence
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedTopic)} onClose={() => setSelectedTopic(null)} title="Topic detail" description={selectedTopic?.topic_name} width="max-w-2xl" footer={<Button size="sm" onClick={() => setSelectedTopic(null)}>Close</Button>}>
        {selectedTopic && (
          <div className="space-y-3 text-xs">
            <p className="text-ink-muted">{selectedTopic.keywords.join(', ')}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Discussion count</p>
                <p className="mt-1 font-semibold text-ink">{formatNumber(selectedTopic.discussion_count)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Growth</p>
                <p className="mt-1 font-semibold text-ink">{selectedTopic.growth_percent >= 0 ? '+' : ''}{selectedTopic.growth_percent}%</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Leading location</p>
                <p className="mt-1 font-semibold text-ink">{selectedTopic.leading_location}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Constituency</p>
                <p className="mt-1 font-semibold text-ink">{selectedTopic.constituency_id || 'All'}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedCluster)} onClose={() => setSelectedCluster(null)} title="Cluster detail" description={selectedCluster?.cluster_name} width="max-w-2xl" footer={<Button size="sm" onClick={() => setSelectedCluster(null)}>Close</Button>}>
        {selectedCluster && (
          <div className="space-y-3 text-xs">
            <p className="text-ink-muted">{selectedCluster.keywords.join(', ')}</p>
            <p className="text-ink-muted">Records: {formatNumber(selectedCluster.discussion_ids.length)}</p>
            <p className="text-ink-muted">Leading sentiment: {selectedCluster.leading_sentiment}</p>
            <p className="text-ink-muted">Locations: {selectedCluster.geographic_distribution.map((item) => `${item.location} (${item.count})`).join(', ')}</p>
            <p className="text-ink-muted">First detected: {formatDateTime(selectedCluster.first_detected)}</p>
            <p className="text-ink-muted">Last updated: {formatDateTime(selectedCluster.last_updated)}</p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(duplicateCandidate)} onClose={() => setDuplicateCandidate(null)} title="Duplicate review" description="Candidate discussion pair" width="max-w-3xl" footer={<Button size="sm" onClick={() => setDuplicateCandidate(null)}>Close</Button>}>
        {duplicateCandidate && (
          <div className="space-y-3 text-xs">
            <div className="rounded-md border border-line p-3">
              <p className="font-semibold text-ink">{duplicateCandidate.primary_id}</p>
              <p className="mt-1 text-ink-muted">{duplicateCandidate.primary_text}</p>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="font-semibold text-ink">{duplicateCandidate.candidate_id}</p>
              <p className="mt-1 text-ink-muted">{duplicateCandidate.candidate_text}</p>
            </div>
            <p className="text-ink-muted">Similarity: {Math.round(duplicateCandidate.similarity_score * 100)}%</p>
            <p className="text-ink-muted">Location comparison: {duplicateCandidate.location_comparison}</p>
            <p className="text-ink-muted">{duplicateCandidate.detection_reason}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}