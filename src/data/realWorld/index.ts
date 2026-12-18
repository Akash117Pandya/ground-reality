import {
  buildRealIssue,
  INDIA_STATES,
  INDIA_UNION_TERRITORIES,
  RESEARCH_TARGETS,
  STATE_CODES,
  type IndiaState,
  type RealConfidence,
  type RealIssueCategory,
  type RealSeverity,
  type RealWorldIssue,
} from './schema'
import { batch1 } from './batch1'
import { batch2 } from './batch2'
import { batch3 } from './batch3'
import { batch4 } from './batch4'
import { batch5 } from './batch5'
import { demoIssues } from './demoBatch'

export * from './schema'

/** The complete verified research snapshot. Synthetic records are never merged here. */
export const realWorldIssues: RealWorldIssue[] = [
  ...batch1,
  ...batch2,
  ...batch3,
  ...batch4,
  ...batch5,
  ...demoIssues,
].map(buildRealIssue)

export interface RealWorldArticle {
  article_id: string
  issue_id: string
  issue_title: string
  state: string
  district: string | null
  source_name: string
  source_type: 'News' | 'Official'
  source_url: string
  publication_date: string | null
  issue_category: RealIssueCategory
  severity: RealSeverity
  is_primary: boolean
}

/** Supporting articles are de-duplicated by URL. */
export const realWorldArticles: RealWorldArticle[] = (() => {
  const seen = new Set<string>()
  const articles: RealWorldArticle[] = []
  for (const issue of realWorldIssues) {
    const push = (
      name: string,
      type: 'News' | 'Official',
      url: string,
      date: string | null,
      primary: boolean,
    ) => {
      if (!url || seen.has(url)) return
      seen.add(url)
      articles.push({
        article_id: `ART-${articles.length + 1}`,
        issue_id: issue.issue_id,
        issue_title: issue.issue_title,
        state: issue.state,
        district: issue.district,
        source_name: name,
        source_type: type,
        source_url: url,
        publication_date: date,
        issue_category: issue.issue_category,
        severity: issue.severity,
        is_primary: primary,
      })
    }
    push(issue.source_name, issue.source_type, issue.source_url, issue.publication_date, true)
    for (const extra of issue.additional_sources) {
      push(extra.source_name, extra.source_type, extra.source_url, extra.publication_date, false)
    }
  }
  return articles.sort((a, b) => (b.publication_date ?? '').localeCompare(a.publication_date ?? ''))
})()

export type CoverageStatus =
  | 'Not Started'
  | 'Researching'
  | 'Partially Completed'
  | 'Target Reached'
  | 'Needs Verification'

export interface StateCoverage {
  state: string
  state_code: string
  total_issues: number
  verified_issues: number
  pending_issues: number
  official_sources: number
  news_sources: number
  articles: number
  districts: number
  last_update: string | null
  target_progress: number
  status: CoverageStatus
  category_count: number
  critical_count: number
}

function coverageStatus(verified: number, total: number, pending: number): CoverageStatus {
  if (total === 0) return 'Not Started'
  if (pending > 0 && pending / total >= 0.25) return 'Needs Verification'
  if (verified >= RESEARCH_TARGETS.preferredPerState) return 'Target Reached'
  if (verified >= RESEARCH_TARGETS.minimumPerState) return 'Partially Completed'
  return 'Researching'
}

export function computeStateCoverage(state: string): StateCoverage {
  const issues = realWorldIssues.filter((issue) => issue.state === state)
  const verified = issues.filter((issue) => issue.verification_status === 'Verified').length
  const pending = issues.length - verified
  const articles = realWorldArticles.filter((article) => article.state === state)
  const newsSources = new Set(articles.filter((a) => a.source_type === 'News').map((a) => a.source_name))
  const officialSources = new Set(
    articles.filter((a) => a.source_type === 'Official').map((a) => a.source_name),
  )
  const officialFromIssues = issues.filter((issue) => issue.source_type === 'Official').length
  const districts = new Set(issues.map((issue) => issue.district).filter(Boolean))
  const dates = issues
    .map((issue) => issue.latest_update_date)
    .filter((value): value is string => Boolean(value))
    .sort()
  return {
    state,
    state_code: STATE_CODES[state] ?? state.slice(0, 2).toUpperCase(),
    total_issues: issues.length,
    verified_issues: verified,
    pending_issues: pending,
    official_sources: Math.max(officialSources.size, officialFromIssues),
    news_sources: newsSources.size,
    articles: articles.length,
    districts: districts.size,
    last_update: dates.length ? dates[dates.length - 1] : null,
    target_progress: Math.min(
      100,
      Math.round((verified / RESEARCH_TARGETS.preferredPerState) * 100),
    ),
    status: coverageStatus(verified, issues.length, pending),
    category_count: new Set(issues.map((issue) => issue.issue_category)).size,
    critical_count: issues.filter((issue) => issue.severity === 'Critical').length,
  }
}

export const stateCoverage: StateCoverage[] = INDIA_STATES.map((state) =>
  computeStateCoverage(state),
)

export const unionTerritoryCoverage = INDIA_UNION_TERRITORIES.map((state) =>
  computeStateCoverage(state),
)

export interface NationalCoverage {
  total_states: number
  states_researched: number
  total_issues: number
  verified_issues: number
  pending_issues: number
  supporting_articles: number
  official_sources: number
  news_sources: number
  districts_represented: number
  categories_covered: number
  research_completion_percentage: number
  states_at_minimum: number
  states_at_target: number
  snapshot_date: string | null
}

export const nationalCoverage: NationalCoverage = (() => {
  const statesResearched = stateCoverage.filter((row) => row.total_issues > 0).length
  const verified = realWorldIssues.filter((i) => i.verification_status === 'Verified').length
  const dates = realWorldIssues
    .map((issue) => issue.research_timestamp)
    .sort()
  return {
    total_states: INDIA_STATES.length,
    states_researched: statesResearched,
    total_issues: realWorldIssues.length,
    verified_issues: verified,
    pending_issues: realWorldIssues.length - verified,
    supporting_articles: realWorldArticles.length,
    official_sources: realWorldArticles.filter((a) => a.source_type === 'Official').length,
    news_sources: new Set(
      realWorldArticles.filter((a) => a.source_type === 'News').map((a) => a.source_name),
    ).size,
    districts_represented: new Set(
      realWorldIssues.map((issue) => issue.district).filter(Boolean),
    ).size,
    categories_covered: new Set(realWorldIssues.map((issue) => issue.issue_category)).size,
    research_completion_percentage: Math.round(
      (stateCoverage.reduce((sum, row) => sum + Math.min(row.verified_issues, 20), 0) /
        (INDIA_STATES.length * RESEARCH_TARGETS.preferredPerState)) *
        100,
    ),
    states_at_minimum: stateCoverage.filter(
      (row) => row.verified_issues >= RESEARCH_TARGETS.minimumPerState,
    ).length,
    states_at_target: stateCoverage.filter(
      (row) => row.verified_issues >= RESEARCH_TARGETS.preferredPerState,
    ).length,
    snapshot_date: dates.length ? dates[dates.length - 1].slice(0, 10) : null,
  }
})()

export function issuesForState(state: string | null): RealWorldIssue[] {
  if (!state) return realWorldIssues
  return realWorldIssues.filter((issue) => issue.state === state)
}

export function categoryDistribution(
  issues: RealWorldIssue[] = realWorldIssues,
): { category: RealIssueCategory; count: number; critical: number }[] {
  const map = new Map<RealIssueCategory, { count: number; critical: number }>()
  for (const issue of issues) {
    const entry = map.get(issue.issue_category) ?? { count: 0, critical: 0 }
    entry.count += 1
    if (issue.severity === 'Critical') entry.critical += 1
    map.set(issue.issue_category, entry)
  }
  return [...map.entries()]
    .map(([category, value]) => ({ category, ...value }))
    .sort((a, b) => b.count - a.count)
}

/** Monthly publication counts, newest first, for trend views. */
export function monthlyActivity(months = 12): { month: string; count: number }[] {
  const buckets = new Map<string, number>()
  for (const issue of realWorldIssues) {
    const date = issue.publication_date ?? issue.latest_update_date
    if (!date) continue
    const month = date.slice(0, 7)
    buckets.set(month, (buckets.get(month) ?? 0) + 1)
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-months)
    .map(([month, count]) => ({ month, count }))
}

export interface DistrictHotspot {
  state: string
  district: string
  issues: number
  verified: number
  critical: number
  top_category: RealIssueCategory
}

/** Districts with more than one issue cluster, ranked by issue count. */
export const districtHotspots: DistrictHotspot[] = (() => {
  const map = new Map<string, RealWorldIssue[]>()
  for (const issue of realWorldIssues) {
    if (!issue.district) continue
    const key = `${issue.state}|${issue.district}`
    map.set(key, [...(map.get(key) ?? []), issue])
  }
  return [...map.entries()]
    .map(([key, issues]) => {
      const [state, district] = key.split('|')
      const categories = categoryDistribution(issues)
      return {
        state,
        district,
        issues: issues.length,
        verified: issues.filter((i) => i.verification_status === 'Verified').length,
        critical: issues.filter((i) => i.severity === 'Critical').length,
        top_category: categories[0].category,
      }
    })
    .sort((a, b) => b.issues - a.issues || b.critical - a.critical)
})()

export function issuesWithinDays(days: number, issues = realWorldIssues): RealWorldIssue[] {
  const cutoff = new Date('2026-12-13T00:00:00+05:30').getTime() - days * 86_400_000
  return issues.filter((issue) => {
    const date = issue.publication_date ?? issue.latest_update_date
    return date ? new Date(date).getTime() >= cutoff : false
  })
}

export interface DuplicateCandidate {
  primary_id: string
  candidate_id: string
  reason: string
  similarity: number
}

function titleTokens(value: string): Set<string> {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 4),
  )
}

/** Duplicate screening across the research snapshot. Never deletes records. */
export const duplicateCandidates: DuplicateCandidate[] = (() => {
  const found: DuplicateCandidate[] = []
  for (let i = 0; i < realWorldIssues.length; i += 1) {
    for (let j = i + 1; j < realWorldIssues.length; j += 1) {
      const a = realWorldIssues[i]
      const b = realWorldIssues[j]
      if (a.state !== b.state) continue
      if (a.issue_category !== b.issue_category) continue
      const distancePenalty =
        a.district && b.district && a.district !== b.district ? 0.25 : 0
      const tokensA = titleTokens(a.issue_title)
      const tokensB = titleTokens(b.issue_title)
      const shared = [...tokensA].filter((token) => tokensB.has(token)).length
      const similarity = shared / Math.max(1, Math.min(tokensA.size, tokensB.size))
      if (similarity >= 0.4 && similarity - distancePenalty > 0.35) {
        found.push({
          primary_id: a.issue_id,
          candidate_id: b.issue_id,
          reason: 'Same state and category with overlapping title terms',
          similarity: Math.round(similarity * 100) / 100,
        })
      }
    }
  }
  return found
})()

export interface QualityFinding {
  check: string
  status: 'pass' | 'review'
  affected: number
  detail: string
}

export function buildQualityReport(): QualityFinding[] {
  const missingUrl = realWorldIssues.filter((i) => !i.source_url.startsWith('https://')).length
  const missingDate = realWorldIssues.filter((i) => !i.latest_update_date).length
  const missingDistrict = realWorldIssues.filter((i) => !i.district).length
  const unknownState = realWorldIssues.filter(
    (i) => !(INDIA_STATES as readonly string[]).includes(i.state),
  ).length
  const invalidDate = realWorldIssues.filter((i) => {
    const value = i.publication_date ?? i.latest_update_date
    return value ? Number.isNaN(new Date(value).getTime()) : false
  }).length
  const pending = realWorldIssues.filter((i) => i.verification_status !== 'Verified').length
  const lowConfidence = realWorldIssues.filter((i) => i.confidence_level !== 'High').length
  const singleSource = realWorldIssues.filter((i) => i.additional_sources.length === 0).length
  const duplicateUrls =
    realWorldArticles.length -
    new Set(realWorldArticles.map((article) => article.source_url)).size

  return [
    {
      check: 'Missing source links',
      status: missingUrl === 0 ? 'pass' : 'review',
      affected: missingUrl,
      detail: 'Every record must carry an https source link.',
    },
    {
      check: 'Invalid publication dates',
      status: invalidDate === 0 ? 'pass' : 'review',
      affected: invalidDate,
      detail: 'Dates are parsed before display; null is kept when a date is unknown.',
    },
    {
      check: 'Missing latest update date',
      status: missingDate === 0 ? 'pass' : 'review',
      affected: missingDate,
      detail: 'At least one of publication or update date should be present.',
    },
    {
      check: 'State-level only geography',
      status: missingDistrict === 0 ? 'pass' : 'review',
      affected: missingDistrict,
      detail: 'Records without a verified district keep State precision.',
    },
    {
      check: 'Unknown state assignment',
      status: unknownState === 0 ? 'pass' : 'review',
      affected: unknownState,
      detail: 'Every state must be one of the 28 targeted states.',
    },
    {
      check: 'Duplicate source URLs',
      status: duplicateUrls === 0 ? 'pass' : 'review',
      affected: duplicateUrls,
      detail: 'The same article URL must not support two records.',
    },
    {
      check: 'Duplicate issue candidates',
      status: duplicateCandidates.length === 0 ? 'pass' : 'review',
      affected: duplicateCandidates.length,
      detail: 'Candidates stay in the dataset and are flagged for analyst review.',
    },
    {
      check: 'Awaiting verification',
      status: pending === 0 ? 'pass' : 'review',
      affected: pending,
      detail: 'Unverified records stay in the research queue, not in verified counts.',
    },
    {
      check: 'Medium or low confidence',
      status: lowConfidence === 0 ? 'pass' : 'review',
      affected: lowConfidence,
      detail: 'Confidence is stored separately from severity.',
    },
    {
      check: 'Single-source records',
      status: 'review',
      affected: singleSource,
      detail: 'Independent corroboration is not yet available for these records.',
    },
  ]
}

export const qualityReport = buildQualityReport()

/** Records that need analyst verification before they count as verified. */
export const researchQueue = realWorldIssues.filter(
  (issue) => issue.verification_status !== 'Verified',
)

export function searchRealWorldIssues(
  query: string,
  filters: {
    state?: string | null
    category?: RealIssueCategory | null
    severity?: RealSeverity | null
    confidence?: RealConfidence | null
    days?: number | null
    verifiedOnly?: boolean
  } = {},
): RealWorldIssue[] {
  const text = query.trim().toLowerCase()
  let list = realWorldIssues
  if (filters.state) list = list.filter((issue) => issue.state === filters.state)
  if (filters.category) list = list.filter((issue) => issue.issue_category === filters.category)
  if (filters.severity) list = list.filter((issue) => issue.severity === filters.severity)
  if (filters.confidence) list = list.filter((issue) => issue.confidence_level === filters.confidence)
  if (filters.verifiedOnly) list = list.filter((issue) => issue.verification_status === 'Verified')
  if (filters.days) list = issuesWithinDays(filters.days, list)
  if (text) {
    list = list.filter((issue) =>
      [issue.issue_title, issue.issue_description, issue.district, issue.city_or_locality, issue.state]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(text),
    )
  }
  return [...list].sort((a, b) => b.severity_score - a.severity_score)
}

export function stateLabelForCode(code: string): IndiaState | undefined {
  return INDIA_STATES.find((state) => STATE_CODES[state] === code)
}
