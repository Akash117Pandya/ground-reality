import {
  constituencyEntityId,
  geographicById,
  geographicPathLabel,
  recordLocalityId,
  wardEntityId,
} from '@/data/geography'
import { issues } from '@/data/issues'
import { shiftDateKey } from '@/data/activity'
import {
  ISSUE_CATEGORIES,
  SEVERITY_ORDER,
  type DateRangeValue,
} from '@/constants/navigation'
import type {
  ActivityRecord,
  ActivitySource,
  GeographicEntity,
  GeographicHotspot,
  IssueCategory,
  IssueLocation,
  Severity,
  VerificationStatus,
} from '@/types'
import {
  formatDayKey,
  recordDate,
  resolveDashboardRange,
  type DashboardRange,
} from './dashboardMetrics'

export { resolveDashboardRange, type DashboardRange }

const issueById = new Map(issues.map((issue) => [issue.issue_id, issue]))

export const GEO_FILTER_DEFAULTS = {
  category: 'all' as const,
  severity: 'all' as const,
  source: 'all' as const,
  verification: 'all' as const,
}

export interface GeoFilterState {
  category: IssueCategory | 'all'
  severity: Severity | 'all'
  source: 'all' | ActivitySource
  verification: 'all' | VerificationStatus
}

export const SOURCE_OPTIONS: { value: 'all' | ActivitySource; label: string }[] = [
  { value: 'all', label: 'All sources' },
  { value: 'complaint', label: 'Complaint portal' },
  { value: 'social', label: 'Social media' },
  { value: 'news', label: 'News' },
  { value: 'citizen', label: 'Citizen feedback' },
]

export const SEVERITY_OPTIONS: { value: 'all' | Severity; label: string }[] = [
  { value: 'all', label: 'All severities' },
  ...SEVERITY_ORDER.map((severity) => ({
    value: severity,
    label: severity.charAt(0).toUpperCase() + severity.slice(1),
  })),
]

export const VERIFICATION_OPTIONS: { value: 'all' | VerificationStatus; label: string }[] = [
  { value: 'all', label: 'All verification states' },
  { value: 'verified', label: 'Verified' },
  { value: 'community_verified', label: 'Community verified' },
  { value: 'unverified', label: 'Unverified' },
  { value: 'rejected', label: 'Rejected' },
]

export const CATEGORY_OPTIONS: { value: IssueCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All categories' },
  ...ISSUE_CATEGORIES.map((category) => ({ value: category, label: category })),
]

export function filterRecordsForGeography(
  records: ActivityRecord[],
  entity: GeographicEntity,
): ActivityRecord[] {
  switch (entity.geographic_type) {
    case 'country':
    case 'state':
      return records
    case 'district': {
      const constituencyIds = new Set(
        records
          .map((record) => record.constituency_id)
          .filter((id) => {
            const acId = constituencyEntityId(id)
            return acId ? geographicById.get(acId)?.parent_geographic_id === entity.geographic_id : false
          }),
      )
      return records.filter((record) => constituencyIds.has(record.constituency_id))
    }
    case 'assembly_constituency':
      return records.filter((record) => record.constituency_id === entity.constituency_id)
    case 'ward':
      return records.filter(
        (record) =>
          record.constituency_id === entity.constituency_id && record.ward === entity.ward_name,
      )
    case 'locality':
      return records.filter(
        (record) =>
          record.constituency_id === entity.constituency_id &&
          recordLocalityId(record) === entity.geographic_id,
      )
    default:
      return records
  }
}

export function applyGeoFilters(
  records: ActivityRecord[],
  filters: GeoFilterState,
): ActivityRecord[] {
  return records.filter((record) => {
    if (filters.category !== 'all' && record.issue_category !== filters.category) return false
    if (filters.source !== 'all' && record.source_type !== filters.source) return false
    if (filters.verification !== 'all' && record.verification_status !== filters.verification)
      return false
    if (filters.severity !== 'all') {
      const issue = issueById.get(record.issue_id)
      if (!issue || issue.severity !== filters.severity) return false
    }
    return true
  })
}

export function countActiveGeoFilters(filters: GeoFilterState): number {
  return Object.values(filters).filter((value) => value !== 'all').length
}

export function buildIssueLocations(records: ActivityRecord[]): IssueLocation[] {
  const grouped = new Map<string, ActivityRecord[]>()
  for (const record of records) {
    const list = grouped.get(record.issue_id) ?? []
    list.push(record)
    grouped.set(record.issue_id, list)
  }

  return Array.from(grouped.entries())
    .map(([issueId, items]) => {
      const issue = issueById.get(issueId)
      if (!issue) return null
      const sorted = items.slice().sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      const latest = sorted[sorted.length - 1]
      return {
        location_id: `loc-${issueId}`,
        issue_id: issueId,
        latitude: issue.latitude,
        longitude: issue.longitude,
        geographic_id:
          wardEntityId(issue.constituency_id, issue.ward) ??
          constituencyEntityId(issue.constituency_id) ??
          '',
        report_count: items.length,
        severity: issue.severity,
        timestamp: latest.timestamp,
        issue_category: issue.issue_category,
        issue_title: issue.issue_title,
        ward: issue.ward,
        constituency_id: issue.constituency_id,
        first_reported: sorted[0].timestamp,
        last_updated: latest.timestamp,
        verification_status: latest.verification_status,
      } satisfies IssueLocation
    })
    .filter((item): item is IssueLocation => item !== null)
    .sort((a, b) => b.report_count - a.report_count)
}

export interface GeoKpi {
  key: string
  label: string
  value: number
  description: string
  tooltip: string
}

export function computeGeoKpis(
  records: ActivityRecord[],
  locations: IssueLocation[],
  hotspots: GeographicHotspot[],
): GeoKpi[] {
  const wards = new Set<string>()
  for (const record of records) {
    const wardId = wardEntityId(record.constituency_id, record.ward)
    if (wardId) wards.add(wardId)
  }
  return [
    {
      key: 'reports',
      label: 'Total Reports',
      value: records.length,
      description: 'Raw synthetic reports in the selected geography.',
      tooltip: 'Raw mention count after the geographic, date and attribute filters.',
    },
    {
      key: 'active',
      label: 'Active Issues',
      value: new Set(records.map((record) => record.issue_id)).size,
      description: 'Distinct issue clusters, de-duplicated by issue id.',
      tooltip: 'Repeated reports about one issue count once.',
    },
    {
      key: 'critical',
      label: 'Critical Issue Locations',
      value: locations.filter((location) => location.severity === 'critical').length,
      description: 'Mapped issue clusters with critical severity.',
      tooltip: 'One mapped issue point per critical issue cluster in the current filters.',
    },
    {
      key: 'wards',
      label: 'Affected Wards',
      value: wards.size,
      description: 'Wards with at least one report in scope.',
      tooltip: 'Distinct fictional wards that contain a filtered synthetic record.',
    },
    {
      key: 'hotspots',
      label: 'Geographic Hotspots',
      value: hotspots.length,
      description: 'Concentration cells with report activity.',
      tooltip: 'Grid cells of about 2 km that contain at least one filtered issue location.',
    },
  ]
}

const HOTSPOT_CELL_DEGREES = 0.02

function hotspotCellKey(latitude: number, longitude: number): string {
  const lat = Math.floor(latitude / HOTSPOT_CELL_DEGREES)
  const lng = Math.floor(longitude / HOTSPOT_CELL_DEGREES)
  return `${lat}_${lng}`
}

function trendForRecords(
  records: ActivityRecord[],
  endKey: string,
): { direction: 'up' | 'down' | 'flat'; percent: number } {
  const windowStart = shiftDateKey(endKey, -6)
  const baselineStart = shiftDateKey(windowStart, -7)
  const baselineEnd = shiftDateKey(windowStart, -1)
  let current = 0
  let baseline = 0
  for (const record of records) {
    const key = recordDate(record)
    if (key >= windowStart && key <= endKey) current += 1
    else if (key >= baselineStart && key <= baselineEnd) baseline += 1
  }
  if (current === baseline) return { direction: 'flat', percent: 0 }
  const percent = baseline === 0 ? 100 : Math.round(((current - baseline) / baseline) * 100)
  return { direction: percent > 0 ? 'up' : 'down', percent }
}

/**
 * Consistent grid clustering: issue points fall into 0.02° cells (about 2 km).
 * This is a reporting concentration measure, not a real-world risk score.
 */
export function computeHotspots(
  records: ActivityRecord[],
  endKey: string,
): GeographicHotspot[] {
  const cells = new Map<string, ActivityRecord[]>()
  for (const record of records) {
    const issue = issueById.get(record.issue_id)
    if (!issue) continue
    const key = hotspotCellKey(issue.latitude, issue.longitude)
    const list = cells.get(key) ?? []
    list.push(record)
    cells.set(key, list)
  }

  return Array.from(cells.entries())
    .map(([cell, items]) => {
      const categoryCounts = new Map<IssueCategory, number>()
      const wardCounts = new Map<string, number>()
      const constituencyCounts = new Map<string, number>()
      const severity_breakdown: Record<Severity, number> = {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      }
      let latTotal = 0
      let lngTotal = 0
      for (const record of items) {
        const issue = issueById.get(record.issue_id)!
        categoryCounts.set(
          record.issue_category,
          (categoryCounts.get(record.issue_category) ?? 0) + 1,
        )
        wardCounts.set(record.ward, (wardCounts.get(record.ward) ?? 0) + 1)
        constituencyCounts.set(
          record.constituency_id,
          (constituencyCounts.get(record.constituency_id) ?? 0) + 1,
        )
        severity_breakdown[issue.severity] += 1
        latTotal += issue.latitude
        lngTotal += issue.longitude
      }
      const dominant = Array.from(categoryCounts.entries()).sort((a, b) => b[1] - a[1])[0]
      const ward = Array.from(wardCounts.entries()).sort((a, b) => b[1] - a[1])[0]
      const constituencyId = Array.from(constituencyCounts.entries()).sort(
        (a, b) => b[1] - a[1],
      )[0]?.[0]
      const constituencyName = constituencyId
        ? (geographicById.get(constituencyEntityId(constituencyId) ?? '')?.geographic_name ?? '')
        : ''
      const trend = trendForRecords(items, endKey)

      return {
        hotspot_id: `hotspot-${cell.replace(/_/g, '-')}`,
        hotspot_name: `${ward?.[0] ?? 'Area'} · ${constituencyName}`,
        dominant_issue: dominant?.[0] ?? 'Water Supply',
        center_latitude: Math.round((latTotal / items.length) * 1_000_000) / 1_000_000,
        center_longitude: Math.round((lngTotal / items.length) * 1_000_000) / 1_000_000,
        total_reports: items.length,
        unique_issue_count: new Set(items.map((record) => record.issue_id)).size,
        severity_breakdown,
        ward: ward?.[0] ?? 'Unknown ward',
        constituency_name: constituencyName,
        trend_direction: trend.direction,
        trend_percent: trend.percent,
        records: items,
      } as GeographicHotspot & { records: ActivityRecord[] }
    })
    .sort((a, b) => b.total_reports - a.total_reports)
}

export interface WardSeriesPoint {
  label: string
  ward: string
  constituencyName: string
  reports: number
}

export function buildWardSeries(records: ActivityRecord[]): WardSeriesPoint[] {
  const grouped = new Map<string, { ward: string; constituency: string; reports: number }>()
  for (const record of records) {
    const key = `${record.constituency_id}|${record.ward}`
    const existing = grouped.get(key)
    if (existing) {
      existing.reports += 1
    } else {
      grouped.set(key, {
        ward: record.ward,
        constituency:
          geographicById.get(constituencyEntityId(record.constituency_id) ?? '')
            ?.geographic_name ?? '',
        reports: 1,
      })
    }
  }
  return Array.from(grouped.values())
    .map((item) => ({
      label: `${item.ward} · ${item.constituency}`,
      ward: item.ward,
      constituencyName: item.constituency,
      reports: item.reports,
    }))
    .sort((a, b) => b.reports - a.reports)
    .slice(0, 10)
}

export interface LocalityCategoryPoint {
  locality: string
  total: number
  [category: string]: string | number
}

export function buildLocalityCategorySeries(records: ActivityRecord[]): {
  data: LocalityCategoryPoint[]
  categories: IssueCategory[]
} {
  const localities = new Map<string, Map<IssueCategory, number>>()
  for (const record of records) {
    const id = recordLocalityId(record)
    if (!id) continue
    const map = localities.get(id) ?? new Map<IssueCategory, number>()
    map.set(record.issue_category, (map.get(record.issue_category) ?? 0) + 1)
    localities.set(id, map)
  }

  const categoryTotals = new Map<IssueCategory, number>()
  for (const map of localities.values()) {
    for (const [category, count] of map) {
      categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + count)
    }
  }
  const categories = ISSUE_CATEGORIES.filter((category) => categoryTotals.has(category))

  const data = Array.from(localities.entries())
    .map(([id, map]) => {
      const locality = geographicById.get(id)
      const point: LocalityCategoryPoint = {
        locality: locality
          ? `${locality.geographic_name} · ${locality.ward_name}`
          : id,
        total: Array.from(map.values()).reduce((sum, count) => sum + count, 0),
      }
      for (const category of categories) {
        point[category] = map.get(category) ?? 0
      }
      return point
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, 8)

  return { data, categories }
}

export interface SeverityAreaPoint {
  area: string
  critical: number
  high: number
  medium: number
  low: number
  total: number
}

export function buildSeverityAreaSeries(records: ActivityRecord[]): SeverityAreaPoint[] {
  const areas = new Map<string, SeverityAreaPoint>()
  for (const record of records) {
    const issue = issueById.get(record.issue_id)
    if (!issue) continue
    const key = `${record.constituency_id}|${record.ward}`
    const area = areas.get(key) ?? {
      area: `${record.ward} · ${
        geographicById.get(constituencyEntityId(record.constituency_id) ?? '')
          ?.geographic_name ?? ''
      }`,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      total: 0,
    }
    area[issue.severity] += 1
    area.total += 1
    areas.set(key, area)
  }
  return Array.from(areas.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 8)
}

export interface LocalityRow {
  localityId: string
  locality: string
  ward: string
  constituencyName: string
  reports: number
  dominantIssue: IssueCategory
  trendDirection: 'up' | 'down' | 'flat'
  trendPercent: number
  latitude: number
  longitude: number
}

export function buildTopLocalities(
  records: ActivityRecord[],
  endKey: string,
): LocalityRow[] {
  const grouped = new Map<string, ActivityRecord[]>()
  for (const record of records) {
    const id = recordLocalityId(record)
    if (!id) continue
    const list = grouped.get(id) ?? []
    list.push(record)
    grouped.set(id, list)
  }

  return Array.from(grouped.entries())
    .map(([localityId, items]) => {
      const entity = geographicById.get(localityId)
      const categoryCounts = new Map<IssueCategory, number>()
      for (const record of items) {
        categoryCounts.set(
          record.issue_category,
          (categoryCounts.get(record.issue_category) ?? 0) + 1,
        )
      }
      const dominant = Array.from(categoryCounts.entries()).sort((a, b) => b[1] - a[1])[0]
      const trend = trendForRecords(items, endKey)
      return {
        localityId,
        locality: entity?.geographic_name ?? localityId,
        ward: entity?.ward_name ?? 'Ward',
        constituencyName:
          geographicById.get(
            constituencyEntityId(entity?.constituency_id ?? '') ?? '',
          )?.geographic_name ?? '',
        reports: items.length,
        dominantIssue: dominant?.[0] ?? 'Water Supply',
        trendDirection: trend.direction,
        trendPercent: trend.percent,
        latitude: entity?.latitude ?? 0,
        longitude: entity?.longitude ?? 0,
      } satisfies LocalityRow
    })
    .sort((a, b) => b.reports - a.reports)
}

export function buildActivitySeries(
  records: ActivityRecord[],
  days = 14,
  endKey?: string,
): { label: string; reports: number }[] {
  const sortedDates = records.map(recordDate).sort()
  const last = endKey ?? sortedDates[sortedDates.length - 1] ?? ''
  if (!last) return []
  return Array.from({ length: days }).map((_, index) => {
    const key = shiftDateKey(last, -(days - 1 - index))
    return {
      label: formatDayKey(key),
      reports: records.filter((record) => recordDate(record) === key).length,
    }
  })
}

export interface GeoSearchResult {
  id: string
  kind: 'place' | 'issue'
  title: string
  subtitle: string
  entityId?: string
  issueId?: string
  latitude?: number
  longitude?: number
}

export function searchGeography(term: string, limit = 12): GeoSearchResult[] {
  const query = term.trim().toLowerCase()
  if (!query) return []

  const places = Array.from(geographicById.values())
    .filter((entity) => {
      const path = `${geographicPathLabel(entity.geographic_id)} ${entity.geographic_name}`.toLowerCase()
      return path.includes(query)
    })
    .map<GeoSearchResult>((entity) => ({
      id: entity.geographic_id,
      kind: 'place',
      title: entity.geographic_name,
      subtitle: geographicPathLabel(entity.geographic_id).replace(/ → /g, ' / '),
      entityId: entity.geographic_id,
      latitude: entity.latitude,
      longitude: entity.longitude,
    }))
    .sort((a, b) => {
      const depth = (id: string) => geographicPathLabel(id).split('→').length
      return depth(b.id) - depth(a.id)
    })
    .slice(0, limit)

  const issueMatches = issues
    .filter((issue) =>
      `${issue.issue_id} ${issue.issue_title} ${issue.issue_category} ${issue.ward}`.toLowerCase().includes(query),
    )
    .map<GeoSearchResult>((issue) => ({
      id: issue.issue_id,
      kind: 'issue',
      title: `${issue.issue_id} · ${issue.issue_title}`,
      subtitle: `${issue.issue_category} · ${issue.ward} · ${issue.issue_id}`,
      entityId: wardEntityId(issue.constituency_id, issue.ward),
      issueId: issue.issue_id,
      latitude: issue.latitude,
      longitude: issue.longitude,
    }))
    .slice(0, Math.max(4, limit - places.length))

  return [...places, ...issueMatches]
}

export function filterLabel(
  value: DateRangeValue,
  custom: { start: string; end: string },
): string {
  return resolveDashboardRange(value, custom).label
}
