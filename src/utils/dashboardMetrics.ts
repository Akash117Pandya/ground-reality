import { ISSUE_CATEGORIES, SEVERITY_ORDER, type DateRangeValue } from '@/constants/navigation'
import { constituencies, issues } from '@/data'
import { SIMULATED_NOW_ISO, SIMULATED_TODAY, shiftDateKey } from '@/data/activity'
import type {
  ActivityRecord,
  ActivitySource,
  IssueCategory,
  IssueStatus,
  Severity,
  TrendDirection,
} from '@/types'
import { formatNumber } from '@/utils/format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const issueById = new Map(issues.map((issue) => [issue.issue_id, issue]))
const constituencyById = new Map(
  constituencies.map((item) => [item.constituency_id, item]),
)

export type DateGranularity = 'daily' | 'weekly' | 'monthly'

export interface DashboardRange {
  startKey: string
  endKey: string
  days: number
  label: string
}

export const SOURCE_LABELS: Record<ActivitySource, string> = {
  complaint: 'Complaint portal',
  social: 'Social media',
  news: 'News',
  citizen: 'Citizen feedback',
}

function normaliseDateKey(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : SIMULATED_TODAY
}

/** Inclusive calendar-day difference between two YYYY-MM-DD keys. */
export function diffDays(startKey: string, endKey: string): number {
  const [sy, sm, sd] = startKey.split('-').map(Number)
  const [ey, em, ed] = endKey.split('-').map(Number)
  return Math.round(
    (Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86_400_000,
  )
}

export function formatDayKey(key: string): string {
  const [, month, day] = key.split('-').map(Number)
  return `${day} ${MONTHS[month - 1]}`
}

export function formatLongDayKey(key: string): string {
  const [year, month, day] = key.split('-').map(Number)
  return `${day} ${MONTHS[month - 1]} ${year}`
}

/** Resolve the global date control into inclusive date keys. */
export function resolveDashboardRange(
  value: DateRangeValue,
  custom: { start: string; end: string },
): DashboardRange {
  let startKey = SIMULATED_TODAY
  let endKey = SIMULATED_TODAY

  switch (value) {
    case 'today':
      break
    case '7d':
      startKey = shiftDateKey(endKey, -6)
      break
    case '90d':
      startKey = shiftDateKey(endKey, -89)
      break
    case 'custom': {
      startKey = normaliseDateKey(custom.start)
      endKey = normaliseDateKey(custom.end)
      if (startKey > endKey) [startKey, endKey] = [endKey, startKey]
      if (endKey > SIMULATED_TODAY) endKey = SIMULATED_TODAY
      if (startKey > SIMULATED_TODAY) startKey = SIMULATED_TODAY
      break
    }
    case '30d':
    default:
      startKey = shiftDateKey(endKey, -29)
      break
  }

  const days = Math.max(1, diffDays(startKey, endKey) + 1)
  const presetLabels: Record<string, string> = {
    today: 'Today',
    '7d': 'Last 7 days',
    '30d': 'Last 30 days',
    '90d': 'Last 90 days',
  }
  const label =
    value === 'custom'
      ? `${formatDayKey(startKey)} – ${formatLongDayKey(endKey)}`
      : (presetLabels[value] ?? 'Last 30 days')

  return { startKey, endKey, days, label }
}

export function previousRange(range: DashboardRange): DashboardRange {
  const endKey = shiftDateKey(range.startKey, -1)
  const startKey = shiftDateKey(endKey, -(range.days - 1))
  return { startKey, endKey, days: range.days, label: 'Previous period' }
}

export function recordDate(record: ActivityRecord): string {
  return record.timestamp.slice(0, 10)
}

export function filterByRange(records: ActivityRecord[], range: DashboardRange): ActivityRecord[] {
  return records.filter((record) => {
    const key = recordDate(record)
    return key >= range.startKey && key <= range.endKey
  })
}

export function filterByConstituency(
  records: ActivityRecord[],
  constituencyId: string,
): ActivityRecord[] {
  return constituencyId
    ? records.filter((record) => record.constituency_id === constituencyId)
    : records
}

export function filterByCategory(
  records: ActivityRecord[],
  category: IssueCategory | null,
): ActivityRecord[] {
  return category ? records.filter((record) => record.issue_category === category) : records
}

export interface KpiMetric {
  key: string
  label: string
  value: number
  description: string
  tooltip: string
  delta?: number
  deltaLabel?: string
  trendPolarity: 'positiveIsUp' | 'positiveIsDown'
}

function percentChange(current: number, previous: number): number | undefined {
  if (previous === 0) return current === 0 ? 0 : undefined
  return Math.round(((current - previous) / previous) * 100)
}

function distinctIssueIds(records: ActivityRecord[]): string[] {
  return Array.from(new Set(records.map((record) => record.issue_id)))
}

/**
 * Six KPI values. All values come from the same filtered activity records.
 * Raw mentions and unique issue clusters are intentionally different measures.
 */
export function computeKpis(
  current: ActivityRecord[],
  previous: ActivityRecord[],
  constituencyRecords: ActivityRecord[],
  selectedConstituencyId: string,
): KpiMetric[] {
  const activeIssueIds = distinctIssueIds(current).filter((id) => {
    const issue = issueById.get(id)
    return issue ? issue.status !== 'resolved' : false
  })
  const criticalIssueIds = distinctIssueIds(current).filter(
    (id) => issueById.get(id)?.severity === 'critical',
  )
  const previousActive = distinctIssueIds(previous).filter((id) => {
    const issue = issueById.get(id)
    return issue ? issue.status !== 'resolved' : false
  })
  const previousCritical = distinctIssueIds(previous).filter(
    (id) => issueById.get(id)?.severity === 'critical',
  )

  const resolved = current.filter(
    (record) =>
      record.source_type === 'complaint' && record.resolution_status === 'resolved',
  ).length
  const previousResolved = previous.filter(
    (record) =>
      record.source_type === 'complaint' && record.resolution_status === 'resolved',
  ).length

  const todayCount = constituencyRecords.filter(
    (record) => recordDate(record) === SIMULATED_TODAY,
  ).length
  const yesterdayKey = shiftDateKey(SIMULATED_TODAY, -1)
  const yesterdayCount = constituencyRecords.filter(
    (record) => recordDate(record) === yesterdayKey,
  ).length

  const monitored = selectedConstituencyId
    ? 1
    : new Set(current.map((record) => record.constituency_id)).size

  return [
    {
      key: 'reports',
      label: 'Total Reports',
      value: current.length,
      description: 'Raw public reports and mentions in the selected period.',
      tooltip:
        'Total raw records from complaint portals, social media, news and citizen feedback. One issue can have several records.',
      delta: percentChange(current.length, previous.length),
      deltaLabel: 'vs previous period',
      trendPolarity: 'positiveIsDown',
    },
    {
      key: 'active',
      label: 'Active Issues',
      value: activeIssueIds.length,
      description: 'Distinct issue clusters with activity in this period.',
      tooltip:
        'Unique issue clusters, de-duplicated by issue id. Repeated reports about the same problem count once.',
      delta: percentChange(activeIssueIds.length, previousActive.length),
      deltaLabel: 'vs previous period',
      trendPolarity: 'positiveIsDown',
    },
    {
      key: 'critical',
      label: 'Critical Issues',
      value: criticalIssueIds.length,
      description: 'Clusters marked critical by the severity rules.',
      tooltip:
        'Issue clusters with a critical severity in the synthetic dataset. These need urgent review in a real deployment.',
      delta: percentChange(criticalIssueIds.length, previousCritical.length),
      deltaLabel: 'vs previous period',
      trendPolarity: 'positiveIsDown',
    },
    {
      key: 'constituencies',
      label: 'Constituencies Monitored',
      value: monitored,
      description: 'Constituencies included in the current dataset view.',
      tooltip:
        'Number of fictional constituencies with records in the selected period. A single-constituency selection shows one.',
      trendPolarity: 'positiveIsDown',
    },
    {
      key: 'resolved',
      label: 'Resolved Complaints',
      value: resolved,
      description: 'Complaint-portal records marked resolved in the period.',
      tooltip:
        'Complaint-portal records only. Citizen feedback and social posts are not counted as formal complaints.',
      delta: percentChange(resolved, previousResolved),
      deltaLabel: 'vs previous period',
      trendPolarity: 'positiveIsUp',
    },
    {
      key: 'today',
      label: 'New Reports Today',
      value: todayCount,
      description: 'Records received in the current simulated day.',
      tooltip:
        'Raw records dated 12 Dec 2026, the fixed simulated reporting day. The value follows the constituency selection, not the date range.',
      delta: percentChange(todayCount, yesterdayCount),
      deltaLabel: 'vs yesterday',
      trendPolarity: 'positiveIsDown',
    },
  ]
}

export interface CategorySlice {
  category: IssueCategory
  count: number
  percentage: number
}

export function computeCategoryDistribution(records: ActivityRecord[]): CategorySlice[] {
  const total = records.length
  if (total === 0) return []
  const counts = new Map<IssueCategory, number>()
  for (const record of records) {
    counts.set(record.issue_category, (counts.get(record.issue_category) ?? 0) + 1)
  }
  return ISSUE_CATEGORIES.map((category) => {
    const count = counts.get(category) ?? 0
    return { category, count, percentage: (count / total) * 100 }
  })
    .filter((slice) => slice.count > 0)
    .sort((a, b) => b.count - a.count)
}

export interface TrendPoint {
  key: string
  label: string
  complaint: number
  social: number
  news: number
  citizen: number
  total: number
}

function weekStartKey(key: string): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const offset = (date.getUTCDay() + 6) % 7
  date.setUTCDate(date.getUTCDate() - offset)
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(
    date.getUTCDate(),
  ).padStart(2, '0')}`
}

export function buildTrendData(
  records: ActivityRecord[],
  range: DashboardRange,
  granularity: DateGranularity,
): TrendPoint[] {
  const buckets = new Map<string, TrendPoint>()

  const addBucket = (key: string, label: string) => {
    if (!buckets.has(key)) {
      buckets.set(key, {
        key,
        label,
        complaint: 0,
        social: 0,
        news: 0,
        citizen: 0,
        total: 0,
      })
    }
    return buckets.get(key)!
  }

  for (let index = 0; index < range.days; index += 1) {
    const dayKey = shiftDateKey(range.startKey, index)
    if (granularity === 'daily') {
      addBucket(dayKey, formatDayKey(dayKey))
    } else if (granularity === 'weekly') {
      const key = weekStartKey(dayKey)
      addBucket(key, `Week of ${formatDayKey(key)}`)
    } else {
      const key = dayKey.slice(0, 7)
      const [year, month] = key.split('-').map(Number)
      addBucket(key, `${MONTHS[month - 1]} ${String(year).slice(2)}`)
    }
  }

  for (const record of records) {
    const dayKey = recordDate(record)
    const key =
      granularity === 'daily'
        ? dayKey
        : granularity === 'weekly'
          ? weekStartKey(dayKey)
          : dayKey.slice(0, 7)
    const bucket = buckets.get(key)
    if (!bucket) continue
    bucket[record.source_type] += 1
    bucket.total += 1
  }

  return Array.from(buckets.values())
}

export interface RankedIssue {
  issueId: string
  title: string
  category: IssueCategory
  severity: Severity
  status: IssueStatus
  trend: TrendDirection
  description: string
  ward: string
  constituencyName: string
  constituencyId: string
  latitude: number
  longitude: number
  count: number
  percentage: number
}

export function rankIssues(records: ActivityRecord[]): RankedIssue[] {
  const total = records.length
  const counts = new Map<string, number>()
  for (const record of records) {
    counts.set(record.issue_id, (counts.get(record.issue_id) ?? 0) + 1)
  }

  return Array.from(counts.entries())
    .map(([issueId, count]) => {
      const issue = issueById.get(issueId)
      if (!issue) return null
      return {
        issueId,
        title: issue.issue_title,
        category: issue.issue_category,
        severity: issue.severity,
        status: issue.status,
        trend: issue.trend_direction,
        description: issue.description,
        ward: issue.ward,
        constituencyName:
          constituencyById.get(issue.constituency_id)?.constituency_name ?? 'Unknown',
        constituencyId: issue.constituency_id,
        latitude: issue.latitude,
        longitude: issue.longitude,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
      }
    })
    .filter((item): item is RankedIssue => item !== null)
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count
      return SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)
    })
}

export interface MapPoint {
  issueId: string
  title: string
  category: IssueCategory
  severity: Severity
  ward: string
  constituencyName: string
  latitude: number
  longitude: number
  count: number
}

export function buildMapPoints(records: ActivityRecord[]): MapPoint[] {
  return rankIssues(records).map((issue) => ({
    issueId: issue.issueId,
    title: issue.title,
    category: issue.category,
    severity: issue.severity,
    ward: issue.ward,
    constituencyName: issue.constituencyName,
    latitude: issue.latitude,
    longitude: issue.longitude,
    count: issue.count,
  }))
}

export interface DashboardInsight {
  id: 'leading' | 'emerging' | 'geographic'
  label: string
  title: string
  emphasis: string
  meta: { label: string; value: string }[]
  explanation: string
  confidence: number
  supportingRecordIds: string[]
  generatedAt: string
}

function latestTimestamp(records: ActivityRecord[]): string {
  if (records.length === 0) return SIMULATED_NOW_ISO
  return records.reduce(
    (latest, record) => (record.timestamp > latest ? record.timestamp : latest),
    records[0].timestamp,
  )
}

function recentRecordIds(records: ActivityRecord[], limit = 3): string[] {
  return records
    .slice()
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit)
    .map((record) => record.record_id)
}

/**
 * Deterministic simulated briefing. Three fixed questions are answered from
 * the same filtered records. No language model is called.
 */
export function computeInsights(records: ActivityRecord[]): DashboardInsight[] {
  const generatedAt = latestTimestamp(records)
  const distribution = computeCategoryDistribution(records)
  const ranked = rankIssues(records)
  const total = records.length

  const leadingCategory = distribution[0]
  const leadingIssue =
    ranked.find((issue) => issue.category === leadingCategory?.category) ?? ranked[0]

  const leading: DashboardInsight = {
    id: 'leading',
    label: 'Leading public concern',
    title: leadingCategory?.category ?? 'No activity',
    emphasis: leadingCategory
      ? `${leadingCategory.percentage.toFixed(0)}% of reports`
      : 'No records in scope',
    meta: leadingIssue
      ? [
          { label: 'Reports', value: formatNumber(leadingCategory?.count ?? 0) },
          { label: 'Top cluster', value: leadingIssue.title },
          { label: 'Location', value: `${leadingIssue.ward}, ${leadingIssue.constituencyName}` },
        ]
      : [{ label: 'Reports', value: '0' }],
    explanation: leadingCategory
      ? `${leadingCategory.category} is the largest category in this period with ${formatNumber(
          leadingCategory.count,
        )} records. The largest single cluster is “${leadingIssue?.title ?? '—'}” with ${formatNumber(
          leadingIssue?.count ?? 0,
        )} records.`
      : 'The current filters return no records. Change the date range or constituency to see a briefing.',
    confidence: leadingCategory
      ? Math.min(0.96, 0.78 + (leadingCategory.percentage / 100) * 0.4)
      : 0.5,
    supportingRecordIds: recentRecordIds(records),
    generatedAt,
  }

  const windowStart = shiftDateKey(SIMULATED_TODAY, -13)
  const baselineStart = shiftDateKey(windowStart, -14)
  const baselineEnd = shiftDateKey(windowStart, -1)
  const currentWindow = records.filter((record) => recordDate(record) >= windowStart)
  const baselineWindow = records.filter((record) => {
    const key = recordDate(record)
    return key >= baselineStart && key <= baselineEnd
  })

  const currentByIssue = new Map<string, number>()
  for (const record of currentWindow) {
    currentByIssue.set(record.issue_id, (currentByIssue.get(record.issue_id) ?? 0) + 1)
  }
  const baselineByIssue = new Map<string, number>()
  for (const record of baselineWindow) {
    baselineByIssue.set(record.issue_id, (baselineByIssue.get(record.issue_id) ?? 0) + 1)
  }

  let emergingIssueId: string | null = null
  let emergingChange = 0
  let emergingCurrent = 0
  let emergingBaseline = 0
  for (const [issueId, count] of currentByIssue) {
    const baseline = baselineByIssue.get(issueId) ?? 0
    if (count < 3) continue
    const change = baseline === 0 ? 100 : Math.round(((count - baseline) / baseline) * 100)
    if (change > emergingChange) {
      emergingChange = change
      emergingIssueId = issueId
      emergingCurrent = count
      emergingBaseline = baseline
    }
  }

  const emergingIssue = emergingIssueId ? ranked.find((issue) => issue.issueId === emergingIssueId) : null
  const emerging: DashboardInsight = {
    id: 'emerging',
    label: 'Emerging issue',
    title: emergingIssue ? emergingIssue.title : 'No emerging pattern',
    emphasis: emergingIssue ? `${emergingChange >= 0 ? '+' : ''}${emergingChange}% vs baseline` : 'Stable',
    meta: emergingIssue
      ? [
          { label: 'Current 14 days', value: formatNumber(emergingCurrent) },
          { label: 'Previous 14 days', value: formatNumber(emergingBaseline) },
          {
            label: 'Period',
            value: `${formatDayKey(windowStart)} – ${formatDayKey(SIMULATED_TODAY)}`,
          },
        ]
      : [{ label: 'Baseline', value: 'No unusual change' }],
    explanation: emergingIssue
      ? `${emergingIssue.category} reports for “${emergingIssue.title}” rose from ${formatNumber(
          emergingBaseline,
        )} to ${formatNumber(emergingCurrent)} records when the last 14 days are compared with the 14 days before.`
      : 'No issue cluster shows a material rise against its own recent baseline for the current filters.',
    confidence: emergingIssue ? Math.min(0.94, 0.7 + Math.min(0.22, emergingChange / 800)) : 0.55,
    supportingRecordIds: recentRecordIds(
      records.filter((record) => record.issue_id === emergingIssueId),
    ),
    generatedAt,
  }

  const placeCounts = new Map<string, ActivityRecord[]>()
  for (const record of records) {
    const key = `${record.constituency_id}|${record.ward}`
    const list = placeCounts.get(key) ?? []
    list.push(record)
    placeCounts.set(key, list)
  }
  const topPlace = Array.from(placeCounts.values()).sort((a, b) => b.length - a.length)[0]
  const placeConstituency = topPlace
    ? constituencyById.get(topPlace[0].constituency_id)
    : undefined
  const placeDistribution = topPlace ? computeCategoryDistribution(topPlace) : []
  const placeShare = topPlace && total > 0 ? (topPlace.length / total) * 100 : 0

  const geographic: DashboardInsight = {
    id: 'geographic',
    label: 'Geographic concentration',
    title: topPlace
      ? `${topPlace[0].ward}, ${placeConstituency?.constituency_name ?? ''}`.trim()
      : 'No concentration',
    emphasis: topPlace ? `${placeShare.toFixed(0)}% of reports` : 'No records',
    meta: topPlace
      ? [
          { label: 'Leading issue', value: placeDistribution[0]?.category ?? '—' },
          { label: 'Reports', value: formatNumber(topPlace.length) },
          {
            label: 'District',
            value: `${placeConstituency?.district ?? '—'} district, ${placeConstituency?.state ?? ''}`,
          },
        ]
      : [{ label: 'Reports', value: '0' }],
    explanation: topPlace
      ? `${topPlace[0].ward} in ${placeConstituency?.constituency_name ?? 'the selected area'} holds the largest share of records. ${placeDistribution[0]?.category ?? 'No category'} leads here with ${formatNumber(
          placeDistribution[0]?.count ?? 0,
        )} records.`
      : 'No ward has a report concentration for the current filters.',
    confidence: topPlace ? Math.min(0.95, 0.76 + (placeShare / 100) * 0.5) : 0.5,
    supportingRecordIds: recentRecordIds(topPlace ?? []),
    generatedAt,
  }

  return [leading, emerging, geographic]
}

export interface PerformanceRow {
  constituencyId: string
  constituencyName: string
  district: string
  totalReports: number
  activeIssues: number
  criticalIssues: number
  resolvedComplaints: number
  leadingIssue: string
}

export function computePerformanceRows(records: ActivityRecord[]): PerformanceRow[] {
  return constituencies.map((constituency) => {
    const rows = records.filter((record) => record.constituency_id === constituency.constituency_id)
    const issueIds = distinctIssueIds(rows)
    const leading = computeCategoryDistribution(rows)[0]
    return {
      constituencyId: constituency.constituency_id,
      constituencyName: constituency.constituency_name,
      district: constituency.district,
      totalReports: rows.length,
      activeIssues: issueIds.filter((id) => issueById.get(id)?.status !== 'resolved').length,
      criticalIssues: issueIds.filter((id) => issueById.get(id)?.severity === 'critical').length,
      resolvedComplaints: rows.filter(
        (record) =>
          record.source_type === 'complaint' && record.resolution_status === 'resolved',
      ).length,
      leadingIssue: leading ? leading.category : 'No reports',
    }
  })
}

export type SourceFilter = 'all' | ActivitySource

export function filterFeed(
  records: ActivityRecord[],
  source: SourceFilter,
  limit = 12,
): ActivityRecord[] {
  return records
    .filter((record) => source === 'all' || record.source_type === source)
    .slice()
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit)
}

export function countBySource(records: ActivityRecord[]): Record<SourceFilter, number> {
  return {
    all: records.length,
    complaint: records.filter((record) => record.source_type === 'complaint').length,
    social: records.filter((record) => record.source_type === 'social').length,
    news: records.filter((record) => record.source_type === 'news').length,
    citizen: records.filter((record) => record.source_type === 'citizen').length,
  }
}
