/**
 * Deterministic duplicate-detection engine.
 *
 * The same inputs always produce the same score. No machine-learning model is
 * connected. Descriptions are compared with normalised token overlap and
 * character bigrams. A future backend can replace `scoreCandidate` with an
 * embedding-based implementation that keeps this result shape.
 */

import type {
  CandidateAssessment,
  MatchLevel,
  MatchWeights,
  ReportCategory,
  ReportIssueCluster,
  ReportLocation,
} from '@/types/reporting'

export const DEFAULT_MATCH_WEIGHTS: MatchWeights = {
  geographic: 35,
  category: 20,
  description: 30,
  temporal: 15,
}

/** Candidate thresholds. These are signals for review, not proof of identity. */
export const MATCH_THRESHOLDS = {
  veryStrong: 90,
  strong: 75,
  possible: 50,
} as const

export const TEMPORAL_WINDOWS: { maxDays: number; score: number }[] = [
  { maxDays: 3, score: 100 },
  { maxDays: 7, score: 85 },
  { maxDays: 30, score: 60 },
  { maxDays: 90, score: 35 },
  { maxDays: 180, score: 20 },
]

const STOPWORDS = new Set([
  'a', 'about', 'after', 'again', 'all', 'also', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'been', 'before', 'being', 'but', 'by', 'can', 'could', 'day', 'days', 'did', 'do',
  'does', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'here', 'him', 'his', 'how',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'last', 'our', 'out', 'over', 'she', 'should',
  'so', 'some', 'still', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these',
  'they', 'this', 'those', 'to', 'us', 'very', 'was', 'we', 'were', 'what', 'when', 'where',
  'which', 'while', 'who', 'why', 'will', 'with', 'would', 'you', 'your',
])

const SYNONYMS: Record<string, string> = {
  water: 'water',
  waters: 'water',
  supply: 'supply',
  supplied: 'supply',
  supplies: 'supply',
  coming: 'supply',
  reached: 'supply',
  reachedus: 'supply',
  flowing: 'supply',
  service: 'supply',
  unavailable: 'outage',
  stopped: 'outage',
  disrupted: 'outage',
  interrupted: 'outage',
  failure: 'outage',
  failed: 'outage',
  fail: 'outage',
  cut: 'outage',
  dry: 'outage',
  pipeline: 'pipe',
  pipelines: 'pipe',
  pipe: 'pipe',
  pipes: 'pipe',
  leakage: 'leak',
  leaking: 'leak',
  leak: 'leak',
  leaks: 'leak',
  tap: 'tap',
  taps: 'tap',
  drinking: 'drinking',
  garbage: 'waste',
  rubbish: 'waste',
  trash: 'waste',
  waste: 'waste',
  sewage: 'sewer',
  sewerage: 'sewer',
  sewer: 'sewer',
  drainage: 'sewer',
  drain: 'sewer',
  drains: 'sewer',
  pothole: 'pothole',
  potholes: 'pothole',
  road: 'road',
  roads: 'road',
  street: 'road',
  power: 'electricity',
  current: 'electricity',
  electricity: 'electricity',
  outage: 'outage',
  transformer: 'transformer',
  light: 'light',
  lights: 'light',
  streetlight: 'light',
  garbagecollection: 'waste',
  smell: 'odour',
  odour: 'odour',
  stink: 'odour',
  contaminated: 'contaminated',
  dirty: 'dirty',
  blocked: 'blocked',
  overflowing: 'overflow',
  overflow: 'overflow',
  damaged: 'damage',
  broken: 'damage',
  repair: 'repair',
  flooding: 'flood',
  flooded: 'flood',
  waterlogging: 'flood',
  waterlogged: 'flood',
  traffic: 'traffic',
  congestion: 'traffic',
  jam: 'traffic',
  hospital: 'hospital',
  school: 'school',
  teacher: 'teacher',
  teachers: 'teacher',
  staff: 'staff',
  doctor: 'doctor',
  pollution: 'pollution',
  smoke: 'smoke',
  dust: 'dust',
}

export const CATEGORY_COMPATIBILITY: Record<ReportCategory, ReportCategory[]> = {
  'Water Supply': ['Sanitation and Drainage', 'Flooding and Waterlogging', 'Public Infrastructure'],
  Electricity: ['Public Infrastructure', 'Government Service Delivery'],
  'Roads and Potholes': ['Public Infrastructure', 'Traffic Congestion', 'Public Transport'],
  'Traffic Congestion': ['Roads and Potholes', 'Public Transport'],
  'Public Transport': ['Traffic Congestion', 'Roads and Potholes'],
  Healthcare: ['Government Service Delivery', 'Public Infrastructure'],
  Education: ['Government Service Delivery', 'Public Infrastructure'],
  'Waste Management': ['Sanitation and Drainage', 'Environmental Concerns'],
  'Sanitation and Drainage': ['Waste Management', 'Water Supply', 'Flooding and Waterlogging'],
  'Flooding and Waterlogging': ['Sanitation and Drainage', 'Water Supply'],
  'Air Pollution': ['Environmental Concerns', 'Public Infrastructure'],
  'Environmental Concerns': ['Air Pollution', 'Waste Management'],
  'Public Infrastructure': ['Roads and Potholes', 'Electricity', 'Water Supply'],
  'Government Service Delivery': ['Public Infrastructure', 'Healthcare', 'Education'],
  'Other Civic Issues': [],
}

/** Remove punctuation, lowercase and collapse whitespace. */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function stem(word: string): string {
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3)
  if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2)
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

export function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(' ')
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    .map((word) => SYNONYMS[word] ?? SYNONYMS[stem(word)] ?? stem(word))
}

/** Adjacent token pairs, used as a phrase-level signal. */
function phrases(tokens: string[]): Set<string> {
  const result = new Set<string>()
  for (let index = 0; index < tokens.length - 1; index += 1) {
    result.add(`${tokens[index]} ${tokens[index + 1]}`)
  }
  return result
}

function dice(left: Set<string>, right: Set<string>): number {
  if (left.size === 0 || right.size === 0) return 0
  let shared = 0
  for (const value of left) if (right.has(value)) shared += 1
  return (2 * shared) / (left.size + right.size)
}

/**
 * 0..1 description similarity from keyword overlap and phrase overlap.
 * One shared word is not enough evidence, so the result is capped in that case.
 */
export function descriptionSimilarity(left: string, right: string): number {
  const leftTokens = tokenize(left)
  const rightTokens = tokenize(right)
  const rightSet = new Set(rightTokens)
  const leftSet = new Set(leftTokens)
  if (leftSet.size === 0 || rightSet.size === 0) return 0
  let shared = 0
  for (const token of leftSet) if (rightSet.has(token)) shared += 1
  const union = leftSet.size + rightSet.size - shared
  const jaccard = union === 0 ? 0 : shared / union
  const phraseScore = dice(phrases(leftTokens), phrases(rightTokens))
  const score = 0.8 * jaccard + 0.2 * phraseScore
  return Math.min(1, shared < 2 ? Math.min(0.12, score) : score)
}

/** 0..1 category compatibility. Exact is 1, a configured related category is 0.6. */
export function categorySimilarity(left: ReportCategory, right: ReportCategory): number {
  if (left === right) return 1
  if (CATEGORY_COMPATIBILITY[left]?.includes(right)) return 0.6
  return 0
}

function sameText(left: string, right: string): boolean {
  const a = normalizeText(left)
  const b = normalizeText(right)
  return Boolean(a) && a === b
}

const LEVEL_SCORE: Record<Exclude<MatchLevel, 'none'>, number> = {
  locality: 100,
  ward: 90,
  city: 75,
  assembly_constituency: 60,
  district: 30,
  state: 10,
}

/** Geographic similarity using the most precise shared level. */
export function geographicMatch(
  left: ReportLocation,
  right: ReportLocation,
): { score: number; level: MatchLevel } {
  if (!sameText(left.state, right.state)) return { score: 0, level: 'none' }

  const leftLocality = normalizeText(left.locality)
  const rightLocality = normalizeText(right.locality)
  if (leftLocality && rightLocality && leftLocality !== rightLocality) {
    // Different localities inside one district are different places.
    return { score: 12, level: 'district' }
  }

  if (sameText(left.locality, right.locality)) return { score: LEVEL_SCORE.locality, level: 'locality' }
  if (sameText(left.ward, right.ward)) return { score: LEVEL_SCORE.ward, level: 'ward' }
  if (sameText(left.city, right.city)) return { score: LEVEL_SCORE.city, level: 'city' }
  if (sameText(left.assembly_constituency, right.assembly_constituency)) {
    return { score: LEVEL_SCORE.assembly_constituency, level: 'assembly_constituency' }
  }
  if (sameText(left.district, right.district)) return { score: LEVEL_SCORE.district, level: 'district' }
  return { score: LEVEL_SCORE.state, level: 'state' }
}

function daysBetween(earlierISO: string, laterISO: string): number {
  const earlier = Date.parse(earlierISO)
  const later = Date.parse(laterISO)
  if (Number.isNaN(earlier) || Number.isNaN(later)) return Number.POSITIVE_INFINITY
  return Math.max(0, Math.abs(later - earlier) / 86_400_000)
}

/** Temporal proximity 0..100. Older issues are down-weighted, never declared resolved. */
export function temporalSimilarity(referenceISO: string, submittedISO: string): number {
  const days = daysBetween(referenceISO, submittedISO)
  for (const window of TEMPORAL_WINDOWS) {
    if (days <= window.maxDays) return window.score
  }
  return 10
}

export function classificationFor(score: number): CandidateAssessment['label'] {
  if (score >= MATCH_THRESHOLDS.veryStrong) return 'Very strong match'
  if (score >= MATCH_THRESHOLDS.strong) return 'Strong potential match'
  if (score >= MATCH_THRESHOLDS.possible) return 'Possible related issue'
  return 'Insufficient evidence'
}

export function scoreCandidate(
  report: {
    issue_category: ReportCategory
    description: string
    location: ReportLocation
    submitted_at: string
  },
  cluster: ReportIssueCluster,
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS,
): CandidateAssessment {
  const geo = geographicMatch(report.location, cluster.location)
  const category = categorySimilarity(report.issue_category, cluster.category)
  const description = descriptionSimilarity(report.description, cluster.issue_title)
  const temporal = temporalSimilarity(cluster.latest_reported_at, report.submitted_at)

  const breakdown = {
    geographic: Math.round(geo.score * (weights.geographic / 100)),
    category: Math.round(category * 100 * (weights.category / 100)),
    description: Math.round(description * 100 * (weights.description / 100)),
    temporal: Math.round(temporal * (weights.temporal / 100)),
  }

  let score = breakdown.geographic + breakdown.category + breakdown.description + breakdown.temporal
  const reasons: string[] = []
  const caps: number[] = []

  if (geo.level !== 'none') {
    reasons.push(`Shared geography: ${geo.level.replace('_', ' ')}.`)
  } else {
    reasons.push('Different state, so geography does not match.')
  }

  if (category === 1) reasons.push('Same issue category.')
  else if (category > 0) reasons.push('Related issue categories.')
  else {
    reasons.push('Different, unrelated issue categories.')
    caps.push(39)
  }

  if (geo.score === 12) {
    reasons.push('Locality differs, so this is not treated as the same place.')
    caps.push(45)
  }

  if (description < 0.15) {
    reasons.push('Descriptions share few meaningful words.')
    caps.push(49)
  } else if (description >= 0.35) {
    reasons.push('Descriptions share several meaningful words.')
  }

  if (temporal >= 85) reasons.push('Reported recently at this location.')
  else if (temporal <= 20) reasons.push('No recent reporting activity at this location.')

  score = Math.min(score, ...caps)
  const requiresManualReview =
    score < MATCH_THRESHOLDS.possible && category > 0 && geo.score >= LEVEL_SCORE.district

  return {
    cluster,
    score: Math.round(score),
    breakdown,
    level: geo.level,
    label: classificationFor(score),
    reasons,
    requiresManualReview,
  }
}

/** All assessed clusters, best first. Low-evidence clusters are kept for review. */
export function findDuplicateCandidates(
  report: {
    issue_category: ReportCategory
    description: string
    location: ReportLocation
    submitted_at: string
  },
  clusters: ReportIssueCluster[],
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS,
): CandidateAssessment[] {
  return clusters
    .filter((cluster) => cluster.current_status !== 'closed')
    .map((cluster) => scoreCandidate(report, cluster, weights))
    .filter((assessment) => assessment.score >= 30 || assessment.requiresManualReview)
    .sort((a, b) => b.score - a.score)
}
