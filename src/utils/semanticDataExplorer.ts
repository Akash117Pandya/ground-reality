import { constituencies, issues, citizenReports, newsRecords, aiInsights } from '@/data'
import { activityRecords } from '@/data/activity'
import { filterByConstituency, filterByRange } from '@/utils/dashboardMetrics'
import type {
  ActivityRecord,
  ActivitySource,
  IssueCategory,
} from '@/types'
import { SIMULATED_TODAY, shiftDateKey } from '@/data/activity'

export interface SemanticDataset {
  dataset_id: string
  dataset_name: string
  description: string
  source_module: string
  record_count: number
  fields: { name: string; type: string }[]
  relationships: string[]
}

export interface SemanticMetric {
  metric_id: string
  metric_name: string
  definition: string
  calculation_method: string
  applicable_sources: string[]
  aggregation_level: string
  available_filters: string[]
  known_limitations: string
}

export interface SemanticQuery {
  query_id: string
  original_question: string
  interpreted_intent: string
  constituency_id: string
  date_range: { startKey: string; endKey: string }
  issue_categories: IssueCategory[]
  source_types: ActivitySource[] | 'all'
  metric: string
  aggregation: string
  top_n: number
  granularity: 'daily' | 'weekly' | 'monthly'
  comparison: { type: string; values: string[] } | null
}

export interface SupportingRecord {
  record_id: string
  source_module: string
  category: string
  geographic: string
  timestamp: string
  related_issue_id: string
}

export interface DataLineage {
  lineage_id: string
  query_id: string
  datasets_used: string[]
  filters_applied: string[]
  transformations: string[]
  aggregation_method: string
  deduplication: string
}

export interface QueryExecutionResult {
  result_id: string
  query_id: string
  status: 'success' | 'empty' | 'unsupported' | 'error'
  summary: string
  kpis: { label: string; value: string }[]
  columns: { key: string; label: string }[]
  rows: Record<string, string | number>[]
  chart_type: 'bar' | 'line' | 'pie' | 'table' | 'none'
  chart_data: Record<string, string | number>[]
  supporting_records: SupportingRecord[]
  lineage: DataLineage
  confidence: number
  warnings: string[]
  sql_preview: string
  interpreted: SemanticQuery
}

const ISSUE_KEYWORDS: Record<IssueCategory, string[]> = {
  'Water Supply': ['water', 'shortage', 'supply'],
  'Road Infrastructure': ['road', 'pothole', 'infrastructure'],
  'Traffic Congestion': ['traffic', 'congestion'],
  Electricity: ['electricity', 'power', 'outage'],
  'Waste Management': ['waste', 'garbage', 'trash'],
  Healthcare: ['health', 'healthcare', 'hospital'],
  Education: ['education', 'school'],
  Employment: ['employment', 'job', 'jobs'],
  'Public Transport': ['transport', 'bus', 'public transport'],
  Sanitation: ['sanitation', 'sewage', 'drain'],
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
}

export const semanticDatasets: SemanticDataset[] = [
  {
    dataset_id: 'constituencies',
    dataset_name: 'Constituencies',
    description: 'Fictional parliamentary and assembly constituencies with geography and population.',
    source_module: 'Constituency Explorer',
    record_count: constituencies.length,
    fields: [
      { name: 'constituency_id', type: 'string' },
      { name: 'constituency_name', type: 'string' },
      { name: 'district', type: 'string' },
      { name: 'state', type: 'string' },
      { name: 'population_estimate', type: 'number' },
      { name: 'ward_count', type: 'number' },
    ],
    relationships: ['issues.constituency_id', 'activity_records.constituency_id'],
  },
  {
    dataset_id: 'geographic_entities',
    dataset_name: 'Geographic Entities',
    description: 'Hierarchical synthetic geography from state to locality.',
    source_module: 'Constituency Explorer',
    record_count: constituencies.length * 4,
    fields: [
      { name: 'geographic_id', type: 'string' },
      { name: 'geographic_name', type: 'string' },
      { name: 'geographic_type', type: 'string' },
      { name: 'parent_geographic_id', type: 'string' },
    ],
    relationships: ['constituencies.constituency_id'],
  },
  {
    dataset_id: 'issues',
    dataset_name: 'Issues',
    description: 'Issue clusters with severity, status, trend and location.',
    source_module: 'Issue Intelligence',
    record_count: issues.length,
    fields: [
      { name: 'issue_id', type: 'string' },
      { name: 'constituency_id', type: 'string' },
      { name: 'issue_category', type: 'string' },
      { name: 'severity', type: 'string' },
      { name: 'status', type: 'string' },
      { name: 'report_count', type: 'number' },
    ],
    relationships: ['constituencies.constituency_id', 'activity_records.issue_id'],
  },
  {
    dataset_id: 'activity_records',
    dataset_name: 'Activity Records',
    description: 'Unified synthetic records from complaint, social, news and citizen feedback sources.',
    source_module: 'Command Center',
    record_count: activityRecords.length,
    fields: [
      { name: 'record_id', type: 'string' },
      { name: 'issue_id', type: 'string' },
      { name: 'constituency_id', type: 'string' },
      { name: 'issue_category', type: 'string' },
      { name: 'source_type', type: 'string' },
      { name: 'timestamp', type: 'string' },
    ],
    relationships: ['issues.issue_id', 'constituencies.constituency_id'],
  },
  {
    dataset_id: 'complaints',
    dataset_name: 'Complaints',
    description: 'Formal synthetic citizen grievance records.',
    source_module: 'Complaint Analysis',
    record_count: citizenReports.length,
    fields: [
      { name: 'report_id', type: 'string' },
      { name: 'issue_category', type: 'string' },
      { name: 'constituency_id', type: 'string' },
      { name: 'ward', type: 'string' },
      { name: 'timestamp', type: 'string' },
    ],
    relationships: ['issues.issue_id', 'constituencies.constituency_id'],
  },
  {
    dataset_id: 'news_articles',
    dataset_name: 'News Articles',
    description: 'Synthetic local news articles with sentiment and issue category.',
    source_module: 'News Intelligence',
    record_count: newsRecords.length,
    fields: [
      { name: 'news_id', type: 'string' },
      { name: 'headline', type: 'string' },
      { name: 'publication_date', type: 'string' },
      { name: 'issue_category', type: 'string' },
      { name: 'constituency_id', type: 'string' },
      { name: 'sentiment', type: 'string' },
    ],
    relationships: ['constituencies.constituency_id'],
  },
  {
    dataset_id: 'social_discussions',
    dataset_name: 'Social Discussions',
    description: 'Synthetic public discussion records with sentiment.',
    source_module: 'Social Listening',
    record_count: activityRecords.filter((record) => record.source_type === 'social').length,
    fields: [
      { name: 'record_id', type: 'string' },
      { name: 'content', type: 'string' },
      { name: 'publication_date', type: 'string' },
      { name: 'sentiment', type: 'string' },
      { name: 'issue_category', type: 'string' },
    ],
    relationships: ['issues.issue_id', 'constituencies.constituency_id'],
  },
  {
    dataset_id: 'ai_insights',
    dataset_name: 'AI Insights',
    description: 'Synthetic AI-generated insights and recommendations.',
    source_module: 'AI Agent Center',
    record_count: aiInsights.length,
    fields: [
      { name: 'insight_id', type: 'string' },
      { name: 'constituency_id', type: 'string' },
      { name: 'insight_type', type: 'string' },
      { name: 'summary', type: 'string' },
      { name: 'confidence_score', type: 'number' },
    ],
    relationships: ['constituencies.constituency_id'],
  },
]

export const semanticMetrics: SemanticMetric[] = [
  {
    metric_id: 'total_reports',
    metric_name: 'Total Reports',
    definition: 'Count of raw synthetic records in scope.',
    calculation_method: 'COUNT(record_id)',
    applicable_sources: ['complaint', 'social', 'news', 'citizen'],
    aggregation_level: 'constituency, category, source, time',
    available_filters: ['constituency', 'date range', 'category', 'source'],
    known_limitations: 'Raw records can repeat the same underlying issue.',
  },
  {
    metric_id: 'unique_issue_clusters',
    metric_name: 'Unique Issue Clusters',
    definition: 'Count of distinct issue identifiers in scope.',
    calculation_method: 'COUNT(DISTINCT issue_id)',
    applicable_sources: ['activity_records', 'issues'],
    aggregation_level: 'constituency, category, source, time',
    available_filters: ['constituency', 'date range', 'category'],
    known_limitations: 'Issue identifiers are synthetic and may not align across all source systems.',
  },
  {
    metric_id: 'complaint_resolution_rate',
    metric_name: 'Complaint Resolution Rate',
    definition: 'Resolved complaints divided by eligible complaints.',
    calculation_method: 'resolved_complaints / eligible_complaints * 100',
    applicable_sources: ['complaints'],
    aggregation_level: 'constituency, department, category',
    available_filters: ['constituency', 'date range', 'category', 'department'],
    known_limitations: 'Rejected complaints are excluded from the eligible population.',
  },
  {
    metric_id: 'average_resolution_time',
    metric_name: 'Average Resolution Time',
    definition: 'Average days between submission and resolution for resolved complaints.',
    calculation_method: 'AVG(resolved_at - submitted_at)',
    applicable_sources: ['complaints'],
    aggregation_level: 'constituency, department, category',
    available_filters: ['constituency', 'date range', 'category'],
    known_limitations: 'Unresolved complaints are excluded.',
  },
  {
    metric_id: 'issue_severity_score',
    metric_name: 'Issue Severity Score',
    definition: 'Synthetic weighted severity score for an issue cluster.',
    calculation_method: 'weighted volume, growth, persistence, geography and reliability',
    applicable_sources: ['issues'],
    aggregation_level: 'issue cluster',
    available_filters: ['constituency', 'category'],
    known_limitations: 'Weights are deterministic demonstration values.',
  },
  {
    metric_id: 'reporting_growth',
    metric_name: 'Reporting Growth',
    definition: 'Percentage change between current and previous periods.',
    calculation_method: '(current - previous) / previous * 100',
    applicable_sources: ['activity_records', 'complaints', 'news', 'social'],
    aggregation_level: 'constituency, category, source',
    available_filters: ['constituency', 'date range', 'category'],
    known_limitations: 'Small baselines can produce large percentage changes.',
  },
  {
    metric_id: 'geographic_concentration',
    metric_name: 'Geographic Concentration',
    definition: 'Share of records in the leading ward.',
    calculation_method: 'leading_ward_records / total_records * 100',
    applicable_sources: ['activity_records', 'complaints'],
    aggregation_level: 'constituency, ward',
    available_filters: ['constituency', 'date range', 'category'],
    known_limitations: 'Concentration does not prove a single root cause.',
  },
  {
    metric_id: 'sentiment_distribution',
    metric_name: 'Sentiment Distribution',
    definition: 'Counts of positive, negative, neutral and mixed sentiment.',
    calculation_method: 'GROUP BY sentiment',
    applicable_sources: ['social', 'news'],
    aggregation_level: 'constituency, category, source',
    available_filters: ['constituency', 'date range', 'category'],
    known_limitations: 'Sentiment is estimated from synthetic text.',
  },
]

function constituencyName(id: string): string {
  return constituencies.find((item) => item.constituency_id === id)?.constituency_name ?? id
}

function containsAny(text: string, values: string[]): boolean {
  return values.some((value) => text.includes(value))
}

function extractConstituencies(question: string): string[] {
  const lower = question.toLowerCase()
  const found: string[] = []
  for (const constituency of constituencies) {
    if (lower.includes(constituency.constituency_name.toLowerCase()) || lower.includes(constituency.constituency_id.toLowerCase())) {
      found.push(constituency.constituency_id)
    }
  }
  if (lower.includes('all constituencies')) return []
  return found
}

function extractCategories(question: string): IssueCategory[] {
  const lower = question.toLowerCase()
  const found: IssueCategory[] = []
  for (const category of Object.keys(ISSUE_KEYWORDS) as IssueCategory[]) {
    const keywords = ISSUE_KEYWORDS[category]
    if (containsAny(lower, keywords) || lower.includes(category.toLowerCase())) {
      found.push(category)
    }
  }
  return Array.from(new Set(found))
}

function extractTopN(question: string): number {
  const match = question.toLowerCase().match(/top\s+(\w+)/)
  if (!match) return 3
  const token = match[1]
  if (/^\d+$/.test(token)) return Math.max(1, Number(token))
  return NUMBER_WORDS[token] ?? 3
}

function extractDateRange(question: string, fallback: { startKey: string; endKey: string }): { startKey: string; endKey: string } {
  const lower = question.toLowerCase()
  const endKey = SIMULATED_TODAY
  const daysMatch = lower.match(/last\s+(\d+)\s+days/)
  if (daysMatch) {
    const days = Number(daysMatch[1])
    return { startKey: shiftDateKey(endKey, -(Math.max(1, days) - 1)), endKey }
  }
  if (lower.includes('last 7 days')) return { startKey: shiftDateKey(endKey, -6), endKey }
  if (lower.includes('last 30 days')) return { startKey: shiftDateKey(endKey, -29), endKey }
  if (lower.includes('last 90 days')) return { startKey: shiftDateKey(endKey, -89), endKey }
  if (lower.includes('this month')) return { startKey: '2026-12-01', endKey }
  if (lower.includes('last month')) return { startKey: '2026-11-01', endKey: '2026-11-30' }
  if (lower.includes('last 3 months')) return { startKey: shiftDateKey(endKey, -89), endKey }
  return fallback
}

function extractSources(question: string): ActivitySource[] | 'all' {
  const lower = question.toLowerCase()
  const sources: ActivitySource[] = []
  if (lower.includes('complaint')) sources.push('complaint')
  if (lower.includes('social') || lower.includes('discussion') || lower.includes('media')) sources.push('social')
  if (lower.includes('news')) sources.push('news')
  if (lower.includes('citizen') || lower.includes('feedback')) sources.push('citizen')
  if (sources.length === 0 || lower.includes('all sources') || lower.includes('all data')) return 'all'
  return Array.from(new Set(sources))
}

function intentFor(question: string): string {
  const lower = question.toLowerCase()
  if (lower.includes('compare')) return 'comparative'
  if (lower.includes('top') && (lower.includes('issue') || lower.includes('problem') || lower.includes('concern'))) return 'top_issues'
  if (lower.includes('complaint')) return 'complaint_analysis'
  if (lower.includes('social') || lower.includes('discussion') || lower.includes('sentiment') || lower.includes('trending')) return 'social_listening'
  if (lower.includes('news')) return 'news_intelligence'
  if (lower.includes('ward') || lower.includes('area') || lower.includes('location') || lower.includes('geographic') || lower.includes('map')) return 'geographic'
  if (lower.includes('trend') || lower.includes('changed') || lower.includes('increased') || lower.includes('monthly') || lower.includes('over time')) return 'historical_trends'
  if (lower.includes('all sources') || lower.includes('cross') || lower.includes('complaints, news') || lower.includes('complaints and news')) return 'cross_source'
  if (lower.includes('issue')) return 'top_issues'
  return 'unsupported'
}

export function interpretQuery(
  question: string,
  selectedConstituencyId: string,
  range: { startKey: string; endKey: string },
): { query: SemanticQuery; supported: boolean; warnings: string[] } {
  const warnings: string[] = []
  const constituenciesFound = extractConstituencies(question)
  const constituencyId = constituenciesFound.length > 0
    ? constituenciesFound[0]
    : question.toLowerCase().includes('all constituencies')
      ? ''
      : selectedConstituencyId
  if (constituenciesFound.length > 1) warnings.push('Multiple constituencies found; using the first one.')
  const categories = extractCategories(question)
  const intent = intentFor(question)
  const supported = intent !== 'unsupported'
  if (!supported) warnings.push('This question type is not supported by the deterministic query engine.')
  if (categories.length === 0 && (intent === 'complaint_analysis' || intent === 'social_listening' || intent === 'news_intelligence' || intent === 'cross_source')) {
    warnings.push('No issue category was detected; all categories will be included.')
  }
  const query: SemanticQuery = {
    query_id: `Q-${Date.now()}`,
    original_question: question,
    interpreted_intent: intent,
    constituency_id: constituencyId,
    date_range: extractDateRange(question, range),
    issue_categories: categories,
    source_types: extractSources(question),
    metric: intent === 'complaint_analysis' ? 'complaint_count' : intent === 'social_listening' ? 'discussion_count' : 'record_count',
    aggregation: intent === 'geographic' ? 'ward' : 'constituency',
    top_n: extractTopN(question),
    granularity: question.toLowerCase().includes('weekly') ? 'weekly' : question.toLowerCase().includes('monthly') ? 'monthly' : 'daily',
    comparison: intent === 'comparative'
      ? { type: constituenciesFound.length >= 2 ? 'constituency' : categories.length >= 2 ? 'category' : 'source', values: constituenciesFound.length >= 2 ? constituenciesFound.slice(0, 2) : categories.length >= 2 ? categories.slice(0, 2) : ['complaint', 'news', 'social'] }
      : null,
  }
  return { query, supported, warnings }
}

function filterActivity(records: ActivityRecord[], query: SemanticQuery): ActivityRecord[] {
  let filtered = records
  if (query.constituency_id) filtered = filterByConstituency(filtered, query.constituency_id)
  filtered = filterByRange(filtered, { startKey: query.date_range.startKey, endKey: query.date_range.endKey, days: 1, label: '' } as any)
  if (query.issue_categories.length > 0) filtered = filtered.filter((record) => query.issue_categories.includes(record.issue_category))
  if (Array.isArray(query.source_types)) filtered = filtered.filter((record) => query.source_types.includes(record.source_type))
  return filtered
}

function filterNews(query: SemanticQuery): typeof newsRecords {
  return newsRecords.filter((record) => {
    const key = record.publication_date.slice(0, 10)
    const inConstituency = query.constituency_id ? record.constituency_id === query.constituency_id : true
    const inDate = key >= query.date_range.startKey && key <= query.date_range.endKey
    const inCategory = query.issue_categories.length === 0 || query.issue_categories.includes(record.issue_category)
    return inConstituency && inDate && inCategory
  })
}

function makeSupporting(records: ActivityRecord[], limit = 8): SupportingRecord[] {
  return records.slice(0, limit).map((record) => ({
    record_id: record.record_id,
    source_module: record.source_type === 'complaint' ? 'Complaint Analysis' : record.source_type === 'social' ? 'Social Listening' : record.source_type === 'news' ? 'News Intelligence' : 'Citizen Feedback',
    category: record.issue_category,
    geographic: `${record.ward}, ${constituencyName(record.constituency_id)}`,
    timestamp: record.timestamp,
    related_issue_id: record.issue_id,
  }))
}

function makeLineage(query: SemanticQuery, datasets: string[], filters: string[], transformations: string[], aggregation: string, dedup: string): DataLineage {
  return {
    lineage_id: `LIN-${query.query_id}`,
    query_id: query.query_id,
    datasets_used: datasets,
    filters_applied: filters,
    transformations,
    aggregation_method: aggregation,
    deduplication: dedup,
  }
}

function sqlFor(query: SemanticQuery): string {
  const scope = query.constituency_id ? `constituency_id = '${query.constituency_id}'` : '1 = 1'
  const category = query.issue_categories.length > 0 ? `issue_category IN (${query.issue_categories.map((item) => `'${item}'`).join(', ')})` : '1 = 1'
  const date = `timestamp BETWEEN '${query.date_range.startKey}' AND '${query.date_range.endKey}'`
  switch (query.interpreted_intent) {
    case 'top_issues':
      return `SELECT issue_category, COUNT(DISTINCT issue_id) AS unique_issues\nFROM unified_issue_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY issue_category\nORDER BY unique_issues DESC\nLIMIT ${query.top_n};`
    case 'complaint_analysis':
      return `SELECT status, COUNT(*) AS complaints\nFROM complaint_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY status;`
    case 'social_listening':
      return `SELECT issue_category, COUNT(*) AS discussions, sentiment\nFROM social_discussion_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY issue_category, sentiment;`
    case 'news_intelligence':
      return `SELECT issue_category, COUNT(*) AS articles\nFROM news_article_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY issue_category;`
    case 'geographic':
      return `SELECT ward, COUNT(*) AS records\nFROM unified_issue_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY ward\nORDER BY records DESC;`
    case 'comparative':
      return `SELECT constituency_id, COUNT(*) AS records\nFROM unified_issue_records\nWHERE ${date} AND ${category}\nGROUP BY constituency_id;`
    case 'historical_trends':
      return `SELECT DATE_TRUNC('${query.granularity}', timestamp) AS period, COUNT(*) AS records\nFROM unified_issue_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY period\nORDER BY period;`
    case 'cross_source':
      return `SELECT source_type, COUNT(*) AS records, COUNT(DISTINCT issue_id) AS unique_issues\nFROM unified_issue_records\nWHERE ${scope} AND ${date} AND ${category}\nGROUP BY source_type;`
    default:
      return `-- Unsupported query type`
  }
}

export function executeQuery(query: SemanticQuery): QueryExecutionResult {
  const warnings: string[] = []
  const baseResult: Omit<QueryExecutionResult, 'summary' | 'kpis' | 'columns' | 'rows' | 'chart_type' | 'chart_data' | 'supporting_records' | 'lineage' | 'confidence'> = {
    result_id: `R-${Date.now()}`,
    query_id: query.query_id,
    status: 'success',
    interpreted: query,
    sql_preview: sqlFor(query),
    warnings,
  }

  if (query.interpreted_intent === 'unsupported') {
    return {
      ...baseResult,
      status: 'unsupported',
      summary: 'This question is not supported by the deterministic query engine. Try one of the suggested questions.',
      kpis: [],
      columns: [],
      rows: [],
      chart_type: 'none',
      chart_data: [],
      supporting_records: [],
      lineage: makeLineage(query, [], ['none'], ['none'], 'none', 'none'),
      confidence: 0,
      warnings: ['Unsupported query type.'],
    }
  }

  switch (query.interpreted_intent) {
    case 'top_issues': {
      const records = filterActivity(activityRecords, query)
      const counts = new Map<string, number>()
      for (const record of records) counts.set(record.issue_id, (counts.get(record.issue_id) ?? 0) + 1)
      const rows = Array.from(counts.entries())
        .map(([issueId, count]) => {
          const issue = issues.find((item) => item.issue_id === issueId)
          return {
            issue: issue?.issue_title ?? issueId,
            category: issue?.issue_category ?? 'Unknown',
            records: count,
            severity: issue?.severity ?? 'medium',
            status: issue?.status ?? 'open',
          }
        })
        .sort((a, b) => Number(b.records) - Number(a.records))
        .slice(0, query.top_n)
      const supporting = makeSupporting(records, 8)
      return {
        ...baseResult,
        status: rows.length ? 'success' : 'empty',
        summary: rows.length
          ? `The top ${rows.length} issue clusters in the selected scope are led by ${rows[0].issue}.`
          : 'No issue records match the selected filters.',
        kpis: [
          { label: 'Matching records', value: String(records.length) },
          { label: 'Unique issue clusters', value: String(counts.size) },
          { label: 'Top issue', value: rows[0]?.issue ?? 'None' },
        ],
        columns: [
          { key: 'issue', label: 'Issue cluster' },
          { key: 'category', label: 'Category' },
          { key: 'records', label: 'Records' },
          { key: 'severity', label: 'Severity' },
          { key: 'status', label: 'Status' },
        ],
        rows,
        chart_type: rows.length ? 'bar' : 'none',
        chart_data: rows.map((row) => ({ name: row.issue, value: row.records })),
        supporting_records: supporting,
        lineage: makeLineage(query, ['activity_records', 'issues'], [`constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`, `categories=${query.issue_categories.join(',') || 'all'}`], ['filter', 'group by issue_id', 'rank', 'limit'], 'COUNT(record_id) GROUP BY issue_id', 'Distinct issue identifiers'),
        confidence: records.length > 0 ? 0.9 : 0.4,
      }
    }
    case 'complaint_analysis': {
      const records = filterActivity(activityRecords, { ...query, source_types: ['complaint'] })
      const statusCounts = new Map<string, number>()
      for (const record of records) {
        const status = record.resolution_status === 'resolved' ? 'Resolved' : record.resolution_status === 'in_progress' ? 'In Progress' : 'Submitted'
        statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1)
      }
      const rows = Array.from(statusCounts.entries()).map(([status, count]) => ({ status, complaints: count }))
      const pending = records.filter((record) => record.resolution_status !== 'resolved').length
      const resolved = records.filter((record) => record.resolution_status === 'resolved').length
      const supporting = makeSupporting(records, 8)
      return {
        ...baseResult,
        status: records.length ? 'success' : 'empty',
        summary: records.length ? `Found ${records.length} complaint records; ${pending} are pending and ${resolved} are resolved or closed.` : 'No complaint records match the selected filters.',
        kpis: [
          { label: 'Complaint records', value: String(records.length) },
          { label: 'Pending', value: String(pending) },
          { label: 'Resolved or closed', value: String(resolved) },
        ],
        columns: [
          { key: 'status', label: 'Status' },
          { key: 'complaints', label: 'Complaints' },
        ],
        rows,
        chart_type: rows.length ? 'bar' : 'none',
        chart_data: rows.map((row) => ({ name: row.status, value: row.complaints })),
        supporting_records: supporting,
        lineage: makeLineage(query, ['citizen_reports'], [`constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter', 'group by status'], 'COUNT(*) GROUP BY status', 'Raw complaint records'),
        confidence: records.length > 0 ? 0.88 : 0.4,
      }
    }
    case 'social_listening': {
      const records = filterActivity(activityRecords, query).filter((record) => record.source_type === 'social')
      const counts = new Map<IssueCategory, number>()
      for (const record of records) counts.set(record.issue_category, (counts.get(record.issue_category) ?? 0) + 1)
      const rows = Array.from(counts.entries()).map(([category, count]) => ({ category, discussions: count })).sort((a, b) => b.discussions - a.discussions)
      const negative = records.filter((record) => record.description.toLowerCase().includes('shortage') || record.description.toLowerCase().includes('broken')).length
      const supporting = makeSupporting(records, 8)
      return {
        ...baseResult,
        status: records.length ? 'success' : 'empty',
        summary: records.length ? `Found ${records.length} social discussion records across ${counts.size} categories.` : 'No social discussion records match the selected filters.',
        kpis: [
          { label: 'Social discussions', value: String(records.length) },
          { label: 'Categories', value: String(counts.size) },
          { label: 'Negative-leaning records', value: String(negative) },
        ],
        columns: [
          { key: 'category', label: 'Category' },
          { key: 'discussions', label: 'Discussions' },
        ],
        rows,
        chart_type: rows.length ? 'bar' : 'none',
        chart_data: rows.map((row) => ({ name: row.category, value: row.discussions })),
        supporting_records: supporting,
        lineage: makeLineage(query, ['activity_records'], [`source_type=social`, `constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter', 'group by category'], 'COUNT(*) GROUP BY issue_category', 'Raw social records'),
        confidence: records.length > 0 ? 0.86 : 0.4,
      }
    }
    case 'news_intelligence': {
      const articles = filterNews(query)
      const counts = new Map<IssueCategory, number>()
      for (const article of articles) counts.set(article.issue_category, (counts.get(article.issue_category) ?? 0) + 1)
      const rows = Array.from(counts.entries()).map(([category, count]) => ({ category, articles: count })).sort((a, b) => b.articles - a.articles)
      const supporting = articles.slice(0, 8).map((article) => ({
        record_id: article.news_id,
        source_module: 'News Intelligence',
        category: article.issue_category,
        geographic: article.location,
        timestamp: article.publication_date,
        related_issue_id: article.news_id,
      }))
      return {
        ...baseResult,
        status: articles.length ? 'success' : 'empty',
        summary: articles.length ? `Found ${articles.length} news articles across ${counts.size} categories.` : 'No news articles match the selected filters.',
        kpis: [
          { label: 'News articles', value: String(articles.length) },
          { label: 'Categories', value: String(counts.size) },
          { label: 'Negative sentiment', value: String(articles.filter((article) => article.sentiment === 'negative').length) },
        ],
        columns: [
          { key: 'category', label: 'Category' },
          { key: 'articles', label: 'Articles' },
        ],
        rows,
        chart_type: rows.length ? 'bar' : 'none',
        chart_data: rows.map((row) => ({ name: row.category, value: row.articles })),
        supporting_records: supporting,
        lineage: makeLineage(query, ['news_records'], [`constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter', 'group by category'], 'COUNT(*) GROUP BY issue_category', 'Raw news records'),
        confidence: articles.length > 0 ? 0.86 : 0.4,
      }
    }
    case 'geographic': {
      const records = filterActivity(activityRecords, query)
      const counts = new Map<string, number>()
      for (const record of records) counts.set(record.ward, (counts.get(record.ward) ?? 0) + 1)
      const rows = Array.from(counts.entries()).map(([ward, count]) => ({ ward, records: count })).sort((a, b) => b.records - a.records).slice(0, 10)
      const supporting = makeSupporting(records, 8)
      return {
        ...baseResult,
        status: records.length ? 'success' : 'empty',
        summary: records.length ? `The leading ward has ${rows[0]?.records ?? 0} records.` : 'No records match the selected filters.',
        kpis: [
          { label: 'Records', value: String(records.length) },
          { label: 'Wards', value: String(counts.size) },
          { label: 'Leading ward', value: rows[0]?.ward ?? 'None' },
        ],
        columns: [
          { key: 'ward', label: 'Ward' },
          { key: 'records', label: 'Records' },
        ],
        rows,
        chart_type: rows.length ? 'bar' : 'none',
        chart_data: rows.map((row) => ({ name: row.ward, value: row.records })),
        supporting_records: supporting,
        lineage: makeLineage(query, ['activity_records'], [`constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter', 'group by ward', 'rank'], 'COUNT(*) GROUP BY ward', 'Raw activity records'),
        confidence: records.length > 0 ? 0.84 : 0.4,
      }
    }
    case 'comparative': {
      const values = query.comparison?.values ?? []
      if (query.comparison?.type === 'constituency' && values.length >= 2) {
        const rows = values.map((id) => {
          const records = filterActivity(activityRecords, { ...query, constituency_id: id })
          const complaints = records.filter((record) => record.source_type === 'complaint').length
          const social = records.filter((record) => record.source_type === 'social').length
          const news = records.filter((record) => record.source_type === 'news').length
          const unique = new Set(records.map((record) => record.issue_id)).size
          return {
            constituency: constituencyName(id),
            records: records.length,
            complaints,
            social,
            news,
            unique_issues: unique,
          }
        })
        const supporting = makeSupporting(filterActivity(activityRecords, query), 8)
        return {
          ...baseResult,
          status: 'success',
          summary: `Compared ${rows.map((row) => row.constituency).join(' and ')}.`,
          kpis: rows.map((row) => ({ label: row.constituency, value: `${row.records} records` })),
          columns: [
            { key: 'constituency', label: 'Constituency' },
            { key: 'records', label: 'Total records' },
            { key: 'complaints', label: 'Complaints' },
            { key: 'social', label: 'Social' },
            { key: 'news', label: 'News' },
            { key: 'unique_issues', label: 'Unique issues' },
          ],
          rows,
          chart_type: 'bar',
          chart_data: rows.map((row) => ({ name: row.constituency, value: row.records })),
          supporting_records: supporting,
          lineage: makeLineage(query, ['activity_records'], [`date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter by constituency', 'aggregate by source'], 'COUNT(*) GROUP BY constituency_id, source_type', 'Raw activity records'),
          confidence: 0.85,
        }
      }
      const categories = values.length >= 2 ? values : query.issue_categories
      if (categories.length >= 2) {
        const rows = categories.map((category) => {
          const records = filterActivity(activityRecords, { ...query, issue_categories: [category as IssueCategory] })
          return { category, records: records.length, unique_issues: new Set(records.map((record) => record.issue_id)).size }
        })
        return {
          ...baseResult,
          status: 'success',
          summary: `Compared ${categories.join(' and ')}.`,
          kpis: rows.map((row) => ({ label: row.category, value: `${row.records} records` })),
          columns: [
            { key: 'category', label: 'Category' },
            { key: 'records', label: 'Records' },
            { key: 'unique_issues', label: 'Unique issues' },
          ],
          rows,
          chart_type: 'bar',
          chart_data: rows.map((row) => ({ name: row.category, value: row.records })),
          supporting_records: makeSupporting(filterActivity(activityRecords, query), 8),
          lineage: makeLineage(query, ['activity_records'], [`date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter by category', 'aggregate'], 'COUNT(*) GROUP BY issue_category', 'Raw activity records'),
          confidence: 0.84,
        }
      }
      const topConstituencies = constituencies.slice(0, 5)
      const rows = topConstituencies.map((constituency) => {
        const records = filterActivity(activityRecords, { ...query, constituency_id: constituency.constituency_id })
        return { constituency: constituency.constituency_name, records: records.length }
      })
      return {
        ...baseResult,
        status: 'success',
        summary: 'Compared the first five constituencies because no two explicit entities were found.',
        kpis: rows.map((row) => ({ label: row.constituency, value: `${row.records} records` })),
        columns: [
          { key: 'constituency', label: 'Constituency' },
          { key: 'records', label: 'Records' },
        ],
        rows,
        chart_type: 'bar',
        chart_data: rows.map((row) => ({ name: row.constituency, value: row.records })),
        supporting_records: makeSupporting(filterActivity(activityRecords, query), 8),
        lineage: makeLineage(query, ['activity_records'], [`date=${query.date_range.startKey}..${query.date_range.endKey}`], ['aggregate by constituency'], 'COUNT(*) GROUP BY constituency_id', 'Raw activity records'),
        confidence: 0.7,
      }
    }
    case 'historical_trends': {
      const records = filterActivity(activityRecords, query)
      const buckets = new Map<string, number>()
      for (const record of records) {
        const key = query.granularity === 'monthly' ? record.timestamp.slice(0, 7) : query.granularity === 'weekly' ? record.timestamp.slice(0, 10) : record.timestamp.slice(0, 10)
        buckets.set(key, (buckets.get(key) ?? 0) + 1)
      }
      const rows = Array.from(buckets.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([key, count]) => ({ period: key, records: count }))
      const peak = rows.reduce((max, row) => (row.records > max.records ? row : max), rows[0] ?? { period: 'None', records: 0 })
      return {
        ...baseResult,
        status: rows.length ? 'success' : 'empty',
        summary: rows.length ? `Peak activity occurred in ${peak.period} with ${peak.records} records.` : 'No records match the selected filters.',
        kpis: [
          { label: 'Records', value: String(records.length) },
          { label: 'Periods', value: String(rows.length) },
          { label: 'Peak period', value: peak.period },
        ],
        columns: [
          { key: 'period', label: 'Period' },
          { key: 'records', label: 'Records' },
        ],
        rows,
        chart_type: rows.length ? 'line' : 'none',
        chart_data: rows.map((row) => ({ name: row.period, value: row.records })),
        supporting_records: makeSupporting(records, 8),
        lineage: makeLineage(query, ['activity_records'], [`constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`], ['filter', 'group by period'], 'COUNT(*) GROUP BY period', 'Raw activity records'),
        confidence: records.length > 0 ? 0.84 : 0.4,
      }
    }
    case 'cross_source': {
      const category = query.issue_categories[0]
      const filteredActivity = filterActivity(activityRecords, query)
      const complaints = filteredActivity.filter((record) => record.source_type === 'complaint')
      const social = filteredActivity.filter((record) => record.source_type === 'social')
      const news = filteredActivity.filter((record) => record.source_type === 'news')
      const citizen = filteredActivity.filter((record) => record.source_type === 'citizen')
      const rows = [
        { source: 'Complaints', records: complaints.length, unique_issues: new Set(complaints.map((record) => record.issue_id)).size },
        { source: 'Social discussions', records: social.length, unique_issues: new Set(social.map((record) => record.issue_id)).size },
        { source: 'News', records: news.length, unique_issues: new Set(news.map((record) => record.issue_id)).size },
        { source: 'Citizen feedback', records: citizen.length, unique_issues: new Set(citizen.map((record) => record.issue_id)).size },
      ].filter((row) => row.records > 0)
      const totalUnique = new Set(filteredActivity.map((record) => record.issue_id)).size
      const supporting = makeSupporting(filteredActivity, 10)
      return {
        ...baseResult,
        status: filteredActivity.length ? 'success' : 'empty',
        summary: category
          ? `Cross-source evidence for ${category}: ${filteredActivity.length} records from ${rows.length} source types, representing ${totalUnique} unique issue clusters.`
          : `Cross-source evidence: ${filteredActivity.length} records from ${rows.length} source types, representing ${totalUnique} unique issue clusters.`,
        kpis: [
          { label: 'Total records', value: String(filteredActivity.length) },
          { label: 'Source types', value: String(rows.length) },
          { label: 'Unique issue clusters', value: String(totalUnique) },
        ],
        columns: [
          { key: 'source', label: 'Source' },
          { key: 'records', label: 'Records' },
          { key: 'unique_issues', label: 'Unique issue clusters' },
        ],
        rows,
        chart_type: rows.length ? 'bar' : 'none',
        chart_data: rows.map((row) => ({ name: row.source, value: row.records })),
        supporting_records: supporting,
        lineage: makeLineage(query, ['activity_records'], [`constituency=${query.constituency_id || 'all'}`, `date=${query.date_range.startKey}..${query.date_range.endKey}`, `category=${category || 'all'}`], ['filter', 'group by source_type', 'count distinct issue_id'], 'COUNT(*) and COUNT(DISTINCT issue_id) GROUP BY source_type', 'Distinct issue identifiers per source; combined counts are not treated as independent incidents'),
        confidence: filteredActivity.length > 0 ? 0.87 : 0.4,
        warnings: ['Counts by source are related evidence, not necessarily independent incidents.'],
      }
    }
    default:
      return {
        ...baseResult,
        status: 'unsupported',
        summary: 'This question is not supported by the deterministic query engine.',
        kpis: [],
        columns: [],
        rows: [],
        chart_type: 'none',
        chart_data: [],
        supporting_records: [],
        lineage: makeLineage(query, [], [], [], 'none', 'none'),
        confidence: 0,
        warnings: ['Unsupported query type.'],
      }
  }
}