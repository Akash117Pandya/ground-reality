import { ISSUE_CATEGORIES, NAV_GROUPS, NAV_ITEMS } from '@/constants/navigation'
import { citizenReports, constituencies, issues, newsRecords } from '@/data'

export interface SearchResult {
  id: string
  group: string
  title: string
  subtitle: string
  icon: string
  path: string
  /** When set, choosing the result selects this constituency. */
  constituencyId?: string
}

const constituencyName = (id: string) =>
  constituencies.find((item) => item.constituency_id === id)?.constituency_name ?? 'All constituencies'

const moduleResults: SearchResult[] = NAV_ITEMS.map((item) => ({
  id: `module-${item.key}`,
  group: 'Modules',
  title: item.label,
  subtitle: NAV_GROUPS.find((group) => group.key === item.group)?.label ?? 'Overview',
  icon: item.icon,
  path: item.path,
}))

const constituencyResults: SearchResult[] = constituencies.map((item) => ({
  id: `constituency-${item.constituency_id}`,
  group: 'Constituencies',
  title: item.constituency_name,
  subtitle: `${item.district} district · ${item.state}`,
  icon: 'MapPin',
  path: '/constituency-explorer',
  constituencyId: item.constituency_id,
}))

const categoryResults: SearchResult[] = ISSUE_CATEGORIES.map((category) => ({
  id: `category-${category}`,
  group: 'Issue categories',
  title: category,
  subtitle: `${issues.filter((issue) => issue.issue_category === category).length} synthetic issues`,
  icon: 'AlertTriangle',
  path: '/issue-intelligence',
}))

const issueResults: SearchResult[] = issues.map((issue) => ({
  id: `issue-${issue.issue_id}`,
  group: 'Issues',
  title: issue.issue_title,
  subtitle: `${issue.issue_category} · ${constituencyName(issue.constituency_id)} · ${issue.ward}`,
  icon: 'AlertTriangle',
  path: '/issue-intelligence',
}))

const newsResults: SearchResult[] = newsRecords.map((record) => ({
  id: `news-${record.news_id}`,
  group: 'News',
  title: record.headline,
  subtitle: `${record.source} · ${record.location}`,
  icon: 'Newspaper',
  path: '/news-intelligence',
}))

const complaintResults: SearchResult[] = citizenReports.map((report) => ({
  id: `report-${report.report_id}`,
  group: 'Complaints',
  title: report.description,
  subtitle: `${report.issue_category} · ${report.ward} · ${constituencyName(report.constituency_id)}`,
  icon: 'ClipboardList',
  path: '/complaint-analysis',
}))

const locationLabels = new Map<string, string>()
for (const item of constituencies) {
  locationLabels.set(item.state, `State · ${constituencies.filter((c) => c.state === item.state).length} constituencies`)
  locationLabels.set(item.district, `District · ${item.state}`)
}
for (const issue of issues) {
  locationLabels.set(issue.ward, `${issue.ward} · ${constituencyName(issue.constituency_id)}`)
}
for (const record of newsRecords) {
  locationLabels.set(record.location, `News location · ${constituencyName(record.constituency_id)}`)
}

const locationResults: SearchResult[] = Array.from(locationLabels.entries()).map(
  ([location, subtitle]) => ({
    id: `location-${location}`,
    group: 'Locations',
    title: location,
    subtitle,
    icon: 'Map',
    path: '/geospatial-intelligence',
  }),
)

const allResults: SearchResult[] = [
  ...moduleResults,
  ...constituencyResults,
  ...categoryResults,
  ...issueResults,
  ...newsResults,
  ...complaintResults,
  ...locationResults,
]

const GROUP_ORDER = [
  'Modules',
  'Constituencies',
  'Issue categories',
  'Issues',
  'News',
  'Complaints',
  'Locations',
]

const GROUP_LIMIT = 6

/** Quick links shown before the user types. */
export const QUICK_RESULTS: SearchResult[] = NAV_ITEMS.filter((item) =>
  [
    'command-center',
    'constituency-explorer',
    'issue-intelligence',
    'social-listening',
    'news-intelligence',
    'geospatial-intelligence',
  ].includes(item.key),
).map((item) => moduleResults.find((result) => result.id === `module-${item.key}`)!)
  .filter(Boolean)

/** Search the central synthetic dataset and the module registry. */
export function searchAll(rawQuery: string): SearchResult[] {
  const term = rawQuery.trim().toLowerCase()
  if (!term) return []

  const matches = allResults.filter((result) =>
    `${result.title} ${result.subtitle} ${result.group}`.toLowerCase().includes(term),
  )

  const scored = matches
    .map((result) => {
      const title = result.title.toLowerCase()
      let score = 3
      if (title === term) score = 0
      else if (title.startsWith(term)) score = 1
      else if (title.includes(term)) score = 2
      return { result, score }
    })
    .sort((a, b) => {
      const groupDelta = GROUP_ORDER.indexOf(a.result.group) - GROUP_ORDER.indexOf(b.result.group)
      if (groupDelta !== 0) return groupDelta
      return a.score - b.score
    })

  const counts: Record<string, number> = {}
  const limited: SearchResult[] = []
  for (const { result } of scored) {
    counts[result.group] = (counts[result.group] ?? 0) + 1
    if (counts[result.group] <= GROUP_LIMIT) limited.push(result)
  }
  return limited
}
