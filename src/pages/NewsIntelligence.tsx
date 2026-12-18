import { useEffect, useMemo, useState } from 'react'
import {
  Download,
  Newspaper,
  Search,
  TrendingUp,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { newsRecords } from '@/data/news'
import { constituencies } from '@/data/constituencies'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import {
  emergingNewsTopics,
  newsArticles,
  newsClusters,
  newsEvents,
  newsMapPoints,
  newsSources,
  newsToActivityRecords,
  type NewsArticle,
  type NewsCluster,
  type NewsEvent,
} from '@/utils/newsIntelligence'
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
import { RealWorldNewsPanel } from '@/components/realworld/panels'
import { HotspotMap } from '@/components/dashboard/HotspotMap'

const SENTIMENT_COLORS: Record<string, string> = {
  positive: '#1F9D63',
  negative: '#B23C39',
  neutral: '#64748B',
  mixed: '#C99A2E',
}

const RELEVANCE_COLORS: Record<string, string> = {
  'Very high relevance': '#B23C39',
  'High relevance': '#C99A2E',
  'Moderate relevance': '#3B82F6',
  'Low relevance': '#64748B',
}

function relevanceCategory(score: number): string {
  if (score >= 75) return 'Very high relevance'
  if (score >= 50) return 'High relevance'
  if (score >= 25) return 'Moderate relevance'
  return 'Low relevance'
}

export default function NewsIntelligence() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const articles = useMemo(
    () => newsArticles(newsRecords, selectedConstituencyId, { startKey: range.startKey, endKey: range.endKey }),
    [selectedConstituencyId, range.startKey, range.endKey],
  )
  const sources = useMemo(() => newsSources(articles), [articles])
  const events = useMemo(() => newsEvents(articles), [articles])
  const clusters = useMemo(() => newsClusters(articles), [articles])
  const emerging = useMemo(() => emergingNewsTopics(articles), [articles])
  const mapPoints = useMemo(() => newsMapPoints(articles), [articles])

  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sentimentFilter, setSentimentFilter] = useState('all')
  const [relevanceFilter, setRelevanceFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<'newest' | 'oldest' | 'relevance'>('newest')
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<NewsEvent | null>(null)
  const [selectedCluster, setSelectedCluster] = useState<NewsCluster | null>(null)
  const [agentRunning, setAgentRunning] = useState(false)

  const [executions, setExecutions] = useLocalStorage<AgentExecution[]>('cp.agentExecutions', [])
  const [insights, setInsights] = useLocalStorage<AgentInsight[]>('cp.agentInsights', [])
  const [, setActivityEvents] = useLocalStorage<any[]>('cp.agentActivity', [])

  const pageSize = 8

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = articles.filter((article) => {
      if (sourceFilter !== 'all' && article.source_id !== sourceFilter) return false
      if (categoryFilter !== 'all' && article.issue_category !== categoryFilter) return false
      if (sentimentFilter !== 'all' && article.sentiment !== sentimentFilter) return false
      if (relevanceFilter !== 'all' && relevanceCategory(article.relevance_score) !== relevanceFilter) return false
      if (query) {
        const haystack = `${article.headline} ${article.summary} ${article.mentioned_locations.join(' ')}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
    const sorted = filtered.slice().sort((a, b) => {
      if (sort === 'oldest') return a.publication_date.localeCompare(b.publication_date)
      if (sort === 'relevance') return b.relevance_score - a.relevance_score
      return b.publication_date.localeCompare(a.publication_date)
    })
    return sorted
  }, [articles, search, sourceFilter, categoryFilter, sentimentFilter, relevanceFilter, sort])

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / pageSize))
  const pagedArticles = filteredArticles.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage(1)
  }, [search, sourceFilter, categoryFilter, sentimentFilter, relevanceFilter, sort])

  const uniqueEvents = events.length
  const relevantArticles = articles.filter((article) => article.relevance_score >= 50).length
  const highPriority = articles.filter((article) => article.relevance_score >= 75).length
  const emergingCount = emerging.length
  const constituenciesCovered = new Set(articles.map((article) => article.geographic_id)).size

  const categoryDistribution = useMemo(() => {
    const counts = new Map<string, number>()
    for (const article of articles) counts.set(article.issue_category, (counts.get(article.issue_category) ?? 0) + 1)
    return Array.from(counts.entries())
      .map(([category, count]) => ({
        category,
        count,
        percentage: articles.length ? (count / articles.length) * 100 : 0,
        relevant: articles.filter((article) => article.issue_category === category && article.relevance_score >= 50).length,
        averageRelevance: Math.round(
          articles.filter((article) => article.issue_category === category).reduce((sum, article) => sum + article.relevance_score, 0) /
            Math.max(1, articles.filter((article) => article.issue_category === category).length),
        ),
      }))
      .sort((a, b) => b.count - a.count)
  }, [articles])

  const sentimentOverTime = useMemo(() => {
    const buckets = new Map<string, Record<string, number>>()
    for (const article of articles) {
      const key = article.publication_date.slice(0, 10)
      const row = buckets.get(key) ?? { positive: 0, negative: 0, neutral: 0, mixed: 0 }
      row[article.sentiment] += 1
      buckets.set(key, row)
    }
    return Array.from(buckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, values]) => ({ date: date.slice(5), ...values }))
  }, [articles])

  const sentimentPie = [
    { name: 'Positive', value: articles.filter((article) => article.sentiment === 'positive').length },
    { name: 'Negative', value: articles.filter((article) => article.sentiment === 'negative').length },
    { name: 'Neutral', value: articles.filter((article) => article.sentiment === 'neutral').length },
    { name: 'Mixed', value: articles.filter((article) => article.sentiment === 'mixed').length },
  ].filter((item) => item.value > 0)

  const sentimentByConstituency = useMemo<{ name: string; positive: number; negative: number; neutral: number; mixed: number }[]>(() => {
    const groups = new Map<string, Record<string, number>>()
    for (const article of articles) {
      const name = constituencies.find((item) => item.constituency_id === article.geographic_id)?.constituency_name ?? article.geographic_id
      const row = groups.get(name) ?? { positive: 0, negative: 0, neutral: 0, mixed: 0 }
      row[article.sentiment] += 1
      groups.set(name, row)
    }
    return Array.from(groups.entries()).map(([name, values]) => ({
      name,
      positive: values.positive ?? 0,
      negative: values.negative ?? 0,
      neutral: values.neutral ?? 0,
      mixed: values.mixed ?? 0,
    }))
  }, [articles])

  const runNewsAgent = async () => {
    setAgentRunning(true)
    const result = runAgentSimulation('news', newsToActivityRecords(articles), selectedConstituencyId)
    await new Promise((resolve) => window.setTimeout(resolve, result.durationMs))
    setExecutions((previous) => [
      {
        execution_id: `EXEC-${Date.now()}-news`,
        agent_id: 'news',
        task_id: `TASK-NEWS-${Date.now()}`,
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
        event_id: `EVT-${Date.now()}-news`,
        timestamp: new Date().toISOString(),
        agent_id: 'news',
        action: `News Monitoring Agent completed analysis of ${result.recordsProcessed} records.`,
        status: 'completed',
        task_id: `TASK-NEWS-${Date.now()}`,
      },
      ...previous,
    ])
    setAgentRunning(false)
  }

  const exportCsv = () => {
    const header = ['article_id', 'headline', 'source', 'publication_date', 'issue_category', 'sentiment', 'relevance_score', 'mentioned_locations', 'related_issue_ids']
    const rows = filteredArticles.map((article) => [
      article.article_id,
      `"${article.headline.replace(/"/g, '""')}"`,
      article.source_id,
      article.publication_date,
      article.issue_category,
      article.sentiment,
      article.relevance_score,
      `"${article.mentioned_locations.join('; ').replace(/"/g, '""')}"`,
      `"${article.related_issue_ids.join('; ').replace(/"/g, '""')}"`,
    ])
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'constituency-pulse-news-intelligence.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const newsExecutions = executions.filter((execution) => execution.agent_id === 'news')
  const newsInsights = insights.filter((insight) => insight.agent_id === 'news')

  return (
    <div className="space-y-5">
      <PageHeader
        title="News Intelligence"
        description="Monitor local developments, identify public concerns and transform news coverage into actionable intelligence."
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
            <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runNewsAgent} disabled={agentRunning}>
              {agentRunning ? 'Running...' : 'Run News Agent'}
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <Newspaper size={11} className="text-accent" />
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <TrendingUp size={11} className="text-ink-faint" />
              Period: {range.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <Newspaper size={11} className="text-ink-faint" />
              {formatNumber(articles.length)} articles
            </span>
          </>
        }
      />

      <RealWorldNewsPanel />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total News Articles" value={formatNumber(articles.length)} icon={<Newspaper size={16} />} tone="accent" tooltip="News articles in the selected scope." footnote="Synthetic article records." />
        <KpiCard label="Relevant Articles" value={formatNumber(relevantArticles)} icon={<Newspaper size={16} />} tone="info" tooltip="Articles with relevance score of 50 or higher." footnote="Calculated from relevance scoring." />
        <KpiCard label="Unique News Events" value={formatNumber(uniqueEvents)} icon={<TrendingUp size={16} />} tone="success" tooltip="Grouped underlying news events." footnote="Grouped by constituency, category and date." />
        <KpiCard label="Emerging News Topics" value={formatNumber(emergingCount)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Topics with unusual recent coverage growth." footnote="Based on historical baselines." />
        <KpiCard label="Constituencies Covered" value={formatNumber(constituenciesCovered)} icon={<Newspaper size={16} />} tone="warning" tooltip="Constituencies with news coverage." footnote="Calculated from articles." />
        <KpiCard label="High-Priority News Events" value={formatNumber(highPriority)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Articles with relevance score of 75 or higher." footnote="Relevance is not factual accuracy." />
      </div>

      <Card>
        <CardHeader title="Local News Feed" subtitle="Searchable and filterable synthetic news articles." />
        <CardBody className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-6">
            <div className="relative md:col-span-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search headlines, summaries or locations"
                className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <Select value={sourceFilter} onChange={setSourceFilter} options={[{ value: 'all', label: 'All sources' }, ...sources.map((source) => ({ value: source.source_id, label: source.source_name }))]} size="sm" />
            <Select value={categoryFilter} onChange={setCategoryFilter} options={[{ value: 'all', label: 'All categories' }, ...Array.from(new Set(articles.map((article) => article.issue_category))).map((category) => ({ value: category, label: category }))]} size="sm" />
            <Select value={sentimentFilter} onChange={setSentimentFilter} options={[{ value: 'all', label: 'All sentiments' }, { value: 'positive', label: 'Positive' }, { value: 'negative', label: 'Negative' }, { value: 'neutral', label: 'Neutral' }, { value: 'mixed', label: 'Mixed' }]} size="sm" />
            <Select value={relevanceFilter} onChange={setRelevanceFilter} options={[{ value: 'all', label: 'All relevance' }, { value: 'Very high relevance', label: 'Very high' }, { value: 'High relevance', label: 'High' }, { value: 'Moderate relevance', label: 'Moderate' }, { value: 'Low relevance', label: 'Low' }]} size="sm" />
            <Select value={sort} onChange={(value) => setSort(value as 'newest' | 'oldest' | 'relevance')} options={[{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'relevance', label: 'Highest relevance' }]} size="sm" />
          </div>
          {pagedArticles.length === 0 ? (
            <EmptyState title="No articles found" description="Adjust the filters or date range to see news articles." />
          ) : (
            <div className="space-y-2">
              {pagedArticles.map((article) => (
                <button
                  key={article.article_id}
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{article.headline}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{article.summary}</p>
                      <p className="mt-1 text-2xs text-ink-muted">
                        {article.source_id} · {article.issue_category} · {article.mentioned_locations.join(', ')} · {formatDateTime(article.publication_date)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={article.sentiment === 'negative' ? 'danger' : article.sentiment === 'positive' ? 'success' : 'neutral'}>
                        {article.sentiment}
                      </Badge>
                      <Badge tone="outline">{article.relevance_score}</Badge>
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
          <CardHeader title="News Sources" subtitle="Fictional source categories and reliability metadata." />
          <CardBody className="space-y-2">
            {sources.length === 0 ? (
              <EmptyState title="No sources" description="No articles match the current filters." />
            ) : (
              sources.map((source) => (
                <div key={source.source_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{source.source_name}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{source.source_type} · Last collection {formatDateTime(source.last_collection)}</p>
                    </div>
                    <Badge tone="outline">{source.reliability_metadata} reliability</Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-2xs text-ink-muted">
                    <span>Articles: {formatNumber(source.articles)}</span>
                    <span>Relevant: {formatNumber(source.relevant_articles)}</span>
                    <span>Status: {source.status}</span>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="News Article Classification" subtitle="Article counts and relevance by category." />
          <CardBody className="space-y-3">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryDistribution} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={55} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Articles</th>
                    <th className="px-3 py-2">Percentage</th>
                    <th className="px-3 py-2">Relevant</th>
                    <th className="px-3 py-2">Avg relevance</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryDistribution.map((row) => (
                    <tr key={row.category} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-medium text-ink">{row.category}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.count)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.percentage.toFixed(1)}%</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.relevant)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.averageRelevance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Extracted Entities" subtitle="Deterministic entity extraction from synthetic article text." />
        <CardBody>
          {articles.length === 0 ? (
            <EmptyState title="No entities" description="No articles match the current filters." />
          ) : (
            <div className="space-y-2">
              {articles.slice(0, 8).map((article) => (
                <div key={article.article_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <p className="text-sm font-semibold text-ink">{article.headline}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {article.entities.map((entity) => (
                      <span key={entity.entity_id} className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2 py-1 text-2xs text-ink">
                        {entity.entity_name}
                        <span className="text-ink-faint">{entity.entity_type} · {Math.round(entity.confidence_score * 100)}%</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Geographic News Intelligence" subtitle="Where news coverage is concentrated." />
          <CardBody>
            <HotspotMap points={mapPoints} selectedCategory={null} />
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-xs font-semibold text-ink">Articles by constituency</p>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {sentimentByConstituency.map((item) => (
                    <li key={item.name} className="flex items-center justify-between gap-3">
                      <span>{item.name}</span>
                      <span className="tabular-nums text-ink">{formatNumber(item.positive + item.negative + item.neutral + item.mixed)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-xs font-semibold text-ink">News hotspots</p>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {mapPoints.slice(0, 5).map((point) => (
                    <li key={point.issueId} className="flex items-center justify-between gap-3">
                      <span>{point.title}</span>
                      <span className="tabular-nums text-ink">{formatNumber(point.count)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="News Sentiment Analysis" subtitle="Sentiment distribution and movement." />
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
                  Negative news sentiment indicates coverage tone. It is not proof of verified public issue severity.
                </p>
              </div>
            </div>
            <div className="mt-4 h-[200px]">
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
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="News Relevance Scoring" subtitle="Transparent relevance scores from normalized inputs." />
          <CardBody className="space-y-3">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={articles.slice(0, 10)} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="article_id" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={55} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="relevance_score" radius={[4, 4, 0, 0]}>
                    {articles.slice(0, 10).map((article) => (
                      <Cell key={article.article_id} fill={RELEVANCE_COLORS[relevanceCategory(article.relevance_score)]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Article</th>
                    <th className="px-3 py-2">Score</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Explanation</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.slice(0, 8).map((article) => (
                    <tr key={article.article_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{article.article_id}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{article.relevance_score}</td>
                      <td className="px-3 py-2 text-ink-muted">{relevanceCategory(article.relevance_score)}</td>
                      <td className="px-3 py-2 text-ink-muted">Geographic, issue, source, recency and content relevance.</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="News Event Tracking" subtitle="Grouped underlying news events." />
          <CardBody className="space-y-2">
            {events.length === 0 ? (
              <EmptyState title="No events" description="No articles match the current filters." />
            ) : (
              events.map((event) => (
                <button
                  key={event.event_id}
                  type="button"
                  onClick={() => setSelectedEvent(event)}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{event.event_title}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{event.issue_category} · {event.publishers.join(', ')}</p>
                    </div>
                    <Badge tone="outline">{formatNumber(event.article_ids.length)} articles</Badge>
                  </div>
                  <p className="mt-2 text-2xs text-ink-muted">
                    {formatDateTime(event.first_reported)} to {formatDateTime(event.last_reported)}
                  </p>
                </button>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Related and Duplicate News" subtitle="Candidate groups for review. Original articles are never deleted." />
          <CardBody>
            {clusters.length === 0 ? (
              <EmptyState title="No related groups" description="No article pairs exceed the similarity threshold." />
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Primary article</th>
                      <th className="px-3 py-2">Related article</th>
                      <th className="px-3 py-2">Similarity</th>
                      <th className="px-3 py-2">Shared entities</th>
                      <th className="px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {clusters.map((cluster) => (
                      <tr key={cluster.cluster_id} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{cluster.article_ids[0]}</td>
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{cluster.article_ids[1]}</td>
                        <td className="px-3 py-2 tabular-nums text-ink">{Math.round(cluster.similarity_score * 100)}%</td>
                        <td className="px-3 py-2 text-ink-muted">{cluster.shared_entities.join(', ')}</td>
                        <td className="px-3 py-2">
                          <Button size="sm" variant="ghost" onClick={() => setSelectedCluster(cluster)}>Review</Button>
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
          <CardHeader title="Emerging News Topics" subtitle="Topics with unusual recent coverage growth." />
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
                      <th className="px-3 py-2">Leading constituency</th>
                      <th className="px-3 py-2">Supporting articles</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emerging.map((item) => (
                      <tr key={item.topic} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-medium text-ink">{item.topic}</td>
                        <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(item.current_volume)}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(item.baseline_volume)}</td>
                        <td className="px-3 py-2 tabular-nums text-ink">{item.percentage_change >= 0 ? '+' : ''}{item.percentage_change}%</td>
                        <td className="px-3 py-2 text-ink-muted">{item.leading_constituency}</td>
                        <td className="px-3 py-2 text-ink-muted">{item.supporting_ids.join(', ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="News Monitoring Agent Integration" subtitle="Reuse the existing News Monitoring Agent." />
        <CardBody className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm text-ink-muted">
              The agent analyzes the current synthetic news dataset for the selected constituency and period.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runNewsAgent} disabled={agentRunning}>
                {agentRunning ? 'Running...' : 'Run News Agent'}
              </Button>
              <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => setExecutions((previous) => previous)}>
                Refresh history
              </Button>
            </div>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
              <p className="font-semibold text-ink">Recent executions</p>
              {newsExecutions.length === 0 ? (
                <p className="mt-2">No News Monitoring Agent executions recorded yet.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {newsExecutions.slice(0, 5).map((execution) => (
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
            {newsInsights.length === 0 ? (
              <EmptyState title="No agent insights" description="Run the News Monitoring Agent to generate insights." />
            ) : (
              newsInsights.slice(0, 5).map((insight) => (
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

      <Modal open={Boolean(selectedArticle)} onClose={() => setSelectedArticle(null)} title="Article detail" description={selectedArticle?.article_id} width="max-w-3xl" footer={<Button size="sm" onClick={() => setSelectedArticle(null)}>Close</Button>}>
        {selectedArticle && (
          <div className="space-y-4">
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-lg font-semibold text-ink">{selectedArticle.headline}</p>
              <p className="mt-2 text-sm text-ink-muted">{selectedArticle.article_content}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Publisher</p>
                <p className="mt-1 font-semibold text-ink">{selectedArticle.source_id}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Published</p>
                <p className="mt-1 font-semibold text-ink">{formatDateTime(selectedArticle.publication_date)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Category</p>
                <p className="mt-1 font-semibold text-ink">{selectedArticle.issue_category}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Sentiment</p>
                <p className="mt-1 font-semibold text-ink">{selectedArticle.sentiment}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Relevance</p>
                <p className="mt-1 font-semibold text-ink">{selectedArticle.relevance_score} · {relevanceCategory(selectedArticle.relevance_score)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Mentioned locations</p>
                <p className="mt-1 font-semibold text-ink">{selectedArticle.mentioned_locations.join(', ')}</p>
              </div>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Extracted entities</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedArticle.entities.map((entity) => (
                  <span key={entity.entity_id} className="inline-flex items-center gap-1 rounded-full border border-line bg-[#F8FAFC] px-2 py-1 text-2xs text-ink">
                    {entity.entity_name}
                    <span className="text-ink-faint">{entity.entity_type} · {Math.round(entity.confidence_score * 100)}%</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Related issue clusters</p>
              <p className="mt-1 text-xs text-ink-muted">{selectedArticle.related_issue_ids.length ? selectedArticle.related_issue_ids.join(', ') : 'No suggested issue match'}</p>
              <Button size="sm" variant="ghost" className="mt-2" onClick={() => window.location.assign('/issue-intelligence')}>
                Open Issue Intelligence
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedEvent)} onClose={() => setSelectedEvent(null)} title="News event" description={selectedEvent?.event_title} width="max-w-2xl" footer={<Button size="sm" onClick={() => setSelectedEvent(null)}>Close</Button>}>
        {selectedEvent && (
          <div className="space-y-3 text-xs">
            <p className="text-ink-muted">{selectedEvent.issue_category}</p>
            <p className="text-ink-muted">Articles: {formatNumber(selectedEvent.article_ids.length)}</p>
            <p className="text-ink-muted">Publishers: {selectedEvent.publishers.join(', ')}</p>
            <p className="text-ink-muted">First reported: {formatDateTime(selectedEvent.first_reported)}</p>
            <p className="text-ink-muted">Last reported: {formatDateTime(selectedEvent.last_reported)}</p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedCluster)} onClose={() => setSelectedCluster(null)} title="Related news review" description="Candidate article pair" width="max-w-2xl" footer={<Button size="sm" onClick={() => setSelectedCluster(null)}>Close</Button>}>
        {selectedCluster && (
          <div className="space-y-3 text-xs">
            <p className="text-ink-muted">Articles: {selectedCluster.article_ids.join(', ')}</p>
            <p className="text-ink-muted">Similarity: {Math.round(selectedCluster.similarity_score * 100)}%</p>
            <p className="text-ink-muted">Shared entities: {selectedCluster.shared_entities.join(', ')}</p>
            <p className="text-ink-muted">Category: {selectedCluster.issue_category}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}