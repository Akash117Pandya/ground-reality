import { constituencies, issues, citizenReports } from '@/data'
import { activityRecords } from '@/data/activity'
import { previousRange } from '@/utils/dashboardMetrics'
import { complaintsFromReports, averageResolutionDays } from '@/utils/complaintAnalysis'
import type { ActivityRecord, ActivitySource, IssueCategory, Issue } from '@/types'
import { SIMULATED_TODAY, shiftDateKey } from '@/data/activity'
import { diffDays } from '@/utils/dashboardMetrics'

export interface TrendPoint {
  period: string
  total: number
  uniqueIssues: number
  complaint: number
  social: number
  news: number
  citizen: number
}

export interface CategoryTrend {
  category: IssueCategory
  current: number
  previous: number
  change: number
  changePercent: number | null
  uniqueIssues: number
  severityScore: number
  direction: 'Increasing' | 'Decreasing' | 'Stable' | 'Newly Emerging'
}

export interface EmergingIssue {
  issueId: string
  title: string
  constituency: string
  firstObserved: string
  currentVolume: number
  baselineVolume: number
  changePercent: number | null
  affectedLocalities: number
  severityScore: number
  detectionReason: string
  supportingIds: string[]
}

export interface Anomaly {
  anomalyId: string
  period: string
  expected: number
  observed: number
  deviation: number
  category: string
  scope: string
  evidenceIds: string[]
  methodology: string
}

export interface PersistenceRow {
  issueId: string
  title: string
  firstObserved: string
  lastObserved: string
  durationDays: number
  reportCount: number
  status: string
  newlyOpened: boolean
  repeatedlyReported: boolean
}

export interface GeoTrendRow {
  ward: string
  constituency: string
  current: number
  previous: number
  change: number
  changePercent: number | null
  state: 'Highest growth' | 'Persistent' | 'Declining' | 'Newly affected' | 'Stable'
}

export interface ComparisonMetricRow {
  entity: string
  totalRecords: number
  uniqueIssues: number
  activeIssues: number
  criticalIssues: number
  pendingComplaints: number
  resolvedComplaints: number
  resolutionRate: number
  avgResolutionTime: number | null
  reportingGrowth: number | null
  geographicCoverage: number
}

const THRESHOLD = 10

function issueById(id: string): Issue | undefined {
  return issues.find((issue) => issue.issue_id === id)
}

function severityRank(severity: string): number {
  return { low: 1, medium: 2, high: 3, critical: 4 }[severity] ?? 2
}

function constituencyById(id: string) {
  return constituencies.find((item) => item.constituency_id === id)
}

function districtForConstituency(id: string): string {
  return constituencyById(id)?.district ?? ''
}

function bucketKey(date: string, granularity: 'daily' | 'weekly' | 'monthly'): string {
  if (granularity === 'monthly') return date.slice(0, 7)
  if (granularity === 'weekly') {
    const [year, month, day] = date.split('-').map(Number)
    const value = new Date(Date.UTC(year, month - 1, day))
    const offset = (value.getUTCDay() + 6) % 7
    value.setUTCDate(value.getUTCDate() - offset)
    return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, '0')}-${String(value.getUTCDate()).padStart(2, '0')}`
  }
  return date
}

export function filterTrendRecords(
  records: ActivityRecord[],
  constituencyId: string,
  range: { startKey: string; endKey: string },
  category: IssueCategory | null,
  source: ActivitySource | 'all',
  severity: string,
): ActivityRecord[] {
  let filtered = constituencyId ? records.filter((record) => record.constituency_id === constituencyId) : records
  filtered = filtered.filter((record) => {
    const key = record.timestamp.slice(0, 10)
    return key >= range.startKey && key <= range.endKey
  })
  if (category) filtered = filtered.filter((record) => record.issue_category === category)
  if (source !== 'all') filtered = filtered.filter((record) => record.source_type === source)
  if (severity !== 'all') {
    filtered = filtered.filter((record) => {
      const issue = issueById(record.issue_id)
      return issue?.severity === severity
    })
  }
  return filtered
}

export function buildTrendPoints(
  records: ActivityRecord[],
  range: { startKey: string; endKey: string },
  granularity: 'daily' | 'weekly' | 'monthly',
): TrendPoint[] {
  const buckets = new Map<string, { total: number; unique: Set<string>; complaint: number; social: number; news: number; citizen: number }>()
  const start = new Date(range.startKey)
  const end = new Date(range.endKey)
  const cursor = new Date(start)
  while (cursor <= end) {
    const key = bucketKey(cursor.toISOString().slice(0, 10), granularity)
    if (!buckets.has(key)) buckets.set(key, { total: 0, unique: new Set(), complaint: 0, social: 0, news: 0, citizen: 0 })
    cursor.setDate(cursor.getDate() + 1)
  }
  for (const record of records) {
    const key = bucketKey(record.timestamp.slice(0, 10), granularity)
    const bucket = buckets.get(key)
    if (!bucket) continue
    bucket.total += 1
    bucket.unique.add(record.issue_id)
    if (record.source_type === 'complaint') bucket.complaint += 1
    if (record.source_type === 'social') bucket.social += 1
    if (record.source_type === 'news') bucket.news += 1
    if (record.source_type === 'citizen') bucket.citizen += 1
  }
  return Array.from(buckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([period, value]) => ({
      period,
      total: value.total,
      uniqueIssues: value.unique.size,
      complaint: value.complaint,
      social: value.social,
      news: value.news,
      citizen: value.citizen,
    }))
}

export function buildCategoryTrends(
  currentRecords: ActivityRecord[],
  previousRecords: ActivityRecord[],
): CategoryTrend[] {
  const categories = Array.from(new Set([...currentRecords, ...previousRecords].map((record) => record.issue_category))) as IssueCategory[]
  return categories
    .map((category) => {
      const current = currentRecords.filter((record) => record.issue_category === category).length
      const previous = previousRecords.filter((record) => record.issue_category === category).length
      const change = current - previous
      const changePercent = previous === 0 ? (current > 0 ? null : 0) : Math.round((change / previous) * 100)
      const uniqueIssues = new Set(currentRecords.filter((record) => record.issue_category === category).map((record) => record.issue_id)).size
      const issueIds = Array.from(new Set(currentRecords.filter((record) => record.issue_category === category).map((record) => record.issue_id)))
      const severityScore = issueIds.length === 0 ? 0 : issueIds.reduce((sum, id) => sum + severityRank(issueById(id)?.severity ?? 'medium'), 0) / issueIds.length
      let direction: CategoryTrend['direction'] = 'Stable'
      if (previous === 0 && current > 0) direction = 'Newly Emerging'
      else if (changePercent !== null && changePercent > THRESHOLD) direction = 'Increasing'
      else if (changePercent !== null && changePercent < -THRESHOLD) direction = 'Decreasing'
      return { category, current, previous, change, changePercent, uniqueIssues, severityScore: Math.round(severityScore * 10) / 10, direction }
    })
    .sort((a, b) => b.current - a.current)
}

export function detectEmergingIssues(records: ActivityRecord[]): EmergingIssue[] {
  const currentStart = shiftDateKey(SIMULATED_TODAY, -13)
  const baselineStart = shiftDateKey(currentStart, -14)
  const baselineEnd = shiftDateKey(currentStart, -1)
  const current = records.filter((record) => record.timestamp.slice(0, 10) >= currentStart && record.timestamp.slice(0, 10) <= SIMULATED_TODAY)
  const baseline = records.filter((record) => {
    const key = record.timestamp.slice(0, 10)
    return key >= baselineStart && key <= baselineEnd
  })
  const currentByIssue = new Map<string, ActivityRecord[]>()
  const baselineByIssue = new Map<string, number>()
  for (const record of current) {
    const list = currentByIssue.get(record.issue_id) ?? []
    list.push(record)
    currentByIssue.set(record.issue_id, list)
  }
  for (const record of baseline) baselineByIssue.set(record.issue_id, (baselineByIssue.get(record.issue_id) ?? 0) + 1)
  const result: EmergingIssue[] = []
  for (const [issueId, currentRecords] of currentByIssue) {
    if (currentRecords.length < 3) continue
    const baselineVolume = baselineByIssue.get(issueId) ?? 0
    const changePercent = baselineVolume === 0 ? null : Math.round(((currentRecords.length - baselineVolume) / baselineVolume) * 100)
    const isEmerging = baselineVolume === 0 || (changePercent !== null && changePercent >= 50)
    if (!isEmerging) continue
    const issue = issueById(issueId)
    const localities = new Set(currentRecords.map((record) => record.ward)).size
    result.push({
      issueId,
      title: issue?.issue_title ?? currentRecords[0].issue_category,
      constituency: constituencyById(currentRecords[0].constituency_id)?.constituency_name ?? currentRecords[0].constituency_id,
      firstObserved: currentRecords.reduce((min, record) => (record.timestamp < min ? record.timestamp : min), currentRecords[0].timestamp),
      currentVolume: currentRecords.length,
      baselineVolume,
      changePercent,
      affectedLocalities: localities,
      severityScore: severityRank(issue?.severity ?? 'medium'),
      detectionReason: baselineVolume === 0 ? 'Recently appeared in the current window.' : `Reporting increased by ${changePercent}% against the previous 14-day baseline.`,
      supportingIds: currentRecords.slice(0, 5).map((record) => record.record_id),
    })
  }
  return result.sort((a, b) => (b.changePercent ?? 100) - (a.changePercent ?? 100))
}

export function detectAnomalies(records: ActivityRecord[], scope: string): Anomaly[] {
  const countsByDay = new Map<string, { count: number; records: ActivityRecord[] }>()
  for (const record of records) {
    const key = record.timestamp.slice(0, 10)
    const row = countsByDay.get(key) ?? { count: 0, records: [] }
    row.count += 1
    row.records.push(record)
    countsByDay.set(key, row)
  }
  const days = Array.from(countsByDay.keys()).sort()
  const result: Anomaly[] = []
  for (let index = 0; index < days.length; index += 1) {
    const day = days[index]
    const priorDays = days.slice(Math.max(0, index - 7), index)
    if (priorDays.length < 3) continue
    const priorCounts = priorDays.map((value) => countsByDay.get(value)!.count)
    const expected = priorCounts.reduce((sum, value) => sum + value, 0) / priorCounts.length
    const variance = priorCounts.reduce((sum, value) => sum + (value - expected) ** 2, 0) / priorCounts.length
    const std = Math.sqrt(variance)
    const observed = countsByDay.get(day)!.count
    const threshold = std === 0 ? 1 : 2 * std
    if (Math.abs(observed - expected) > threshold && Math.abs(observed - expected) >= 2) {
      const dominant = countsByDay.get(day)!.records.reduce((map, record) => {
        map.set(record.issue_category, (map.get(record.issue_category) ?? 0) + 1)
        return map
      }, new Map<IssueCategory, number>())
      const category = Array.from(dominant.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Unknown'
      result.push({
        anomalyId: `ANOM-${day}`,
        period: day,
        expected: Math.round(expected * 10) / 10,
        observed,
        deviation: Math.round((observed - expected) * 10) / 10,
        category,
        scope,
        evidenceIds: countsByDay.get(day)!.records.slice(0, 5).map((record) => record.record_id),
        methodology: 'Rolling 7-day mean and standard deviation; flagged when observed differs by more than two standard deviations.',
      })
    }
  }
  return result.sort((a, b) => b.period.localeCompare(a.period))
}

export function buildPersistence(records: ActivityRecord[], range: { startKey: string; endKey: string }): PersistenceRow[] {
  const groups = new Map<string, ActivityRecord[]>()
  for (const record of records) {
    const list = groups.get(record.issue_id) ?? []
    list.push(record)
    groups.set(record.issue_id, list)
  }
  const recentStart = shiftDateKey(range.endKey, -13)
  return Array.from(groups.entries())
    .map(([issueId, items]) => {
      const issue = issueById(issueId)
      const first = items.reduce((min, record) => (record.timestamp < min ? record.timestamp : min), items[0].timestamp)
      const last = items.reduce((max, record) => (record.timestamp > max ? record.timestamp : max), items[0].timestamp)
      return {
        issueId,
        title: issue?.issue_title ?? items[0].issue_category,
        firstObserved: first,
        lastObserved: last,
        durationDays: diffDays(first.slice(0, 10), last.slice(0, 10)),
        reportCount: items.length,
        status: issue?.status ?? 'open',
        newlyOpened: first.slice(0, 10) >= recentStart,
        repeatedlyReported: items.length > 1,
      }
    })
    .sort((a, b) => b.durationDays - a.durationDays)
}

export function buildGeoTrends(currentRecords: ActivityRecord[], previousRecords: ActivityRecord[]): GeoTrendRow[] {
  const currentByWard = new Map<string, { count: number; constituency: string }>()
  const previousByWard = new Map<string, number>()
  for (const record of currentRecords) {
    const row = currentByWard.get(record.ward) ?? { count: 0, constituency: record.constituency_id }
    row.count += 1
    currentByWard.set(record.ward, row)
  }
  for (const record of previousRecords) previousByWard.set(record.ward, (previousByWard.get(record.ward) ?? 0) + 1)
  return Array.from(currentByWard.entries())
    .map(([ward, value]) => {
      const previous = previousByWard.get(ward) ?? 0
      const change = value.count - previous
      const changePercent = previous === 0 ? (value.count > 0 ? null : 0) : Math.round((change / previous) * 100)
      let state: GeoTrendRow['state'] = 'Stable'
      if (previous === 0 && value.count > 0) state = 'Newly affected'
      else if (changePercent !== null && changePercent > 20) state = 'Highest growth'
      else if (changePercent !== null && changePercent < -20) state = 'Declining'
      else if (value.count >= 5 && changePercent !== null && Math.abs(changePercent) <= 20) state = 'Persistent'
      return {
        ward,
        constituency: constituencyById(value.constituency)?.constituency_name ?? value.constituency,
        current: value.count,
        previous,
        change,
        changePercent,
        state,
      }
    })
    .sort((a, b) => b.current - a.current)
}

export function computeComparison(
  type: string,
  entities: string[],
  range: { startKey: string; endKey: string },
  categoryFilter: IssueCategory | null,
  sourceFilter: ActivitySource | 'all',
  constituencyId = '',
): ComparisonMetricRow[] {
  const previous = previousRange({ startKey: range.startKey, endKey: range.endKey, days: 1, label: '' } as any)
  const entityList = entities.length > 0 ? entities : []
  const resolveRecords = (entity: string, usePrevious = false) => {
    const r = usePrevious ? previous : { startKey: range.startKey, endKey: range.endKey, days: 1, label: '' }
    let records = activityRecords
    if (type === 'constituency') records = records.filter((record) => record.constituency_id === entity)
    else if (type === 'district') records = records.filter((record) => districtForConstituency(record.constituency_id) === entity)
    else if (type === 'ward') records = records.filter((record) => record.ward === entity)
    else if (type === 'category') records = records.filter((record) => record.issue_category === entity)
    else if (type === 'source') records = records.filter((record) => record.source_type === entity)
    else if (type === 'period') {
      if (constituencyId) records = records.filter((record) => record.constituency_id === constituencyId)
    }
    records = records.filter((record) => {
      const key = record.timestamp.slice(0, 10)
      return key >= r.startKey && key <= r.endKey
    })
    if (categoryFilter) records = records.filter((record) => record.issue_category === categoryFilter)
    if (sourceFilter !== 'all' && type !== 'source') records = records.filter((record) => record.source_type === sourceFilter)
    return records
  }
  const complaintMetricsFor = (entity: string, usePrevious = false) => {
    const r = usePrevious ? previous : { startKey: range.startKey, endKey: range.endKey, days: 1, label: '' }
    let reports = citizenReports
    if (type === 'constituency') reports = reports.filter((report) => report.constituency_id === entity)
    else if (type === 'district') reports = reports.filter((report) => districtForConstituency(report.constituency_id) === entity)
    else if (type === 'ward') reports = reports.filter((report) => report.ward === entity)
    else if (type === 'category') reports = reports.filter((report) => report.issue_category === entity)
    reports = reports.filter((report) => {
      const key = report.timestamp.slice(0, 10)
      return key >= r.startKey && key <= r.endKey
    })
    if (categoryFilter) reports = reports.filter((report) => report.issue_category === categoryFilter)
    const complaints = complaintsFromReports(reports)
    const pending = complaints.filter((complaint) => !['Resolved', 'Closed', 'Rejected'].includes(complaint.status)).length
    const resolved = complaints.filter((complaint) => complaint.status === 'Resolved' || complaint.status === 'Closed').length
    const eligible = complaints.filter((complaint) => complaint.status !== 'Rejected').length
    return {
      pending,
      resolved,
      rate: eligible > 0 ? Math.round((resolved / eligible) * 100) : 0,
      avg: averageResolutionDays(complaints),
    }
  }
  return entityList.map((entity) => {
    const usePrevious = type === 'period' && entity === 'Previous period'
    const records = resolveRecords(entity, usePrevious)
    const complaintMetrics = complaintMetricsFor(entity, usePrevious)
    const uniqueIssues = new Set(records.map((record) => record.issue_id)).size
    const activeIssues = new Set(records.filter((record) => {
      const issue = issueById(record.issue_id)
      return issue ? issue.status !== 'resolved' : true
    }).map((record) => record.issue_id)).size
    const criticalIssues = new Set(records.filter((record) => issueById(record.issue_id)?.severity === 'critical').map((record) => record.issue_id)).size
    const currentCount = records.length
    const previousRecords = resolveRecords(entity, true)
    const previousCount = previousRecords.length
    const growth = previousCount === 0 ? (currentCount > 0 ? null : 0) : Math.round(((currentCount - previousCount) / previousCount) * 100)
    const wards = new Set(records.map((record) => record.ward)).size
    const label = type === 'constituency' ? (constituencyById(entity)?.constituency_name ?? entity)
      : type === 'district' ? entity
      : type === 'ward' ? entity
      : type === 'source' ? entity
      : type === 'category' ? entity
      : entity
    return {
      entity: label,
      totalRecords: currentCount,
      uniqueIssues,
      activeIssues,
      criticalIssues,
      pendingComplaints: complaintMetrics.pending,
      resolvedComplaints: complaintMetrics.resolved,
      resolutionRate: complaintMetrics.rate,
      avgResolutionTime: complaintMetrics.avg,
      reportingGrowth: growth,
      geographicCoverage: wards,
    }
  })
}