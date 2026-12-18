/**
 * Real-world research data schema.
 *
 * This dataset is kept strictly separate from the synthetic demonstration
 * dataset. Records here describe real, sourced public-interest issues and are
 * never merged into synthetic records without an explicit combined view.
 */

export const REAL_CATEGORIES = [
  'Water Supply',
  'Electricity',
  'Roads',
  'Traffic',
  'Public Transport',
  'Healthcare',
  'Education',
  'Employment',
  'Agriculture',
  'Waste Management',
  'Sanitation',
  'Flooding',
  'Pollution',
  'Air Quality',
  'Industry',
  'Housing',
  'Rural Infrastructure',
  'Public Safety',
  'Government Services',
  'Disaster Management',
  'Land',
  'Digital Connectivity',
  'Tourism',
] as const

export type RealIssueCategory = (typeof REAL_CATEGORIES)[number]
export type RealSeverity = 'Low' | 'Medium' | 'High' | 'Critical'
export type RealIssueStatus = 'Ongoing' | 'Resolved' | 'Emerging' | 'Historical'
export type RealSourceType = 'News' | 'Official'
export type RealVerificationStatus = 'Verified' | 'Partially verified' | 'Awaiting verification'
export type RealConfidence = 'High' | 'Medium' | 'Low'
export type GeographicPrecision = 'State' | 'District' | 'City' | 'Locality'

export type IssueOrigin = 'verified_research' | 'citizen_report' | 'demo_synthetic'

export interface RealSourceReference {
  source_name: string
  source_type: RealSourceType
  source_url: string
  publication_date: string | null
}

/** One researched issue cluster. Article links live in the source fields. */
export interface RealWorldIssue {
  issue_id: string
  country: 'India'
  state: string
  district: string | null
  city_or_locality: string | null
  issue_title: string
  issue_category: RealIssueCategory
  issue_description: string
  issue_status: RealIssueStatus
  severity: RealSeverity
  severity_score: number
  first_reported_date: string | null
  latest_update_date: string | null
  event_date: string | null
  publication_date: string | null
  source_name: string
  source_type: RealSourceType
  source_url: string
  additional_sources: RealSourceReference[]
  evidence_summary: string
  geographic_precision: GeographicPrecision
  latitude: number | null
  longitude: number | null
  verification_status: RealVerificationStatus
  confidence_level: RealConfidence
  data_type: IssueOrigin
  research_timestamp: string
}

/** Compact authoring shape used by the batch files. */
export interface RawRealIssue {
  id: string
  state: string
  district?: string | null
  locality?: string | null
  title: string
  category: string
  description: string
  status?: RealIssueStatus
  severity: RealSeverity
  published?: string | null
  updated?: string | null
  event?: string | null
  source: string
  sourceType?: RealSourceType
  url: string
  extra?: { name: string; url: string; published?: string | null }[]
  evidence: string
  precision?: GeographicPrecision
  confidence?: RealConfidence
  latitude?: number | null
  longitude?: number | null
  dataType?: IssueOrigin
}

export const RESEARCH_TIMESTAMP = '2026-12-13T00:00:00+05:30'

const CATEGORY_RULES: { match: RegExp; category: RealIssueCategory }[] = [
  { match: /air quality|pm2\.5|pm10|smog|stubble|farm fire/i, category: 'Air Quality' },
  { match: /water|jal jeevan|reservoir|tap|pipeline|sewage treatment|arsenic/i, category: 'Water Supply' },
  { match: /electric|power|streetlight|discom|transformer|load.?shedding|smart meter/i, category: 'Electricity' },
  { match: /public transport|bus|metro|railway|ferry/i, category: 'Public Transport' },
  { match: /traffic|congestion|parking|black spot|road safety|accident/i, category: 'Traffic' },
  { match: /road|highway|bridge|pothole|flyover|nh-?\d|street/i, category: 'Roads' },
  { match: /hospital|health|doctor|dengue|malaria|chandipura|malnutrition|phc|medical/i, category: 'Healthcare' },
  { match: /school|education|teacher|student|dropout|classroom|college/i, category: 'Education' },
  { match: /employment|job|unemployment|recruitment|vacanc|skill/i, category: 'Employment' },
  { match: /farmer|agricultur|paddy|crop|drought|irrigation/i, category: 'Agriculture' },
  { match: /flood|waterlog|deluge|inundat|embankment|dam breach|cyclone/i, category: 'Flooding' },
  { match: /waste|garbage|dump|landfill|slurry|plastic/i, category: 'Waste Management' },
  { match: /sanitation|drain|sewer|toilet|open defecation/i, category: 'Sanitation' },
  { match: /pollution|effluent|contaminat|river water|faecal/i, category: 'Pollution' },
  { match: /industr|factory|mining|coal block|port|plant|industrial safety/i, category: 'Industry' },
  { match: /housing|eviction|slum|demolition|unauthorised colon/i, category: 'Housing' },
  { match: /rural|village|pmgsy|bridge|connectivity road/i, category: 'Rural Infrastructure' },
  { match: /safety|dog bite|fire|hostage|crime|women safety|drug/i, category: 'Public Safety' },
  { match: /government service|public grievance|grievance|procurement|corruption|complaint|service delivery|rti|cag/i, category: 'Government Services' },
  { match: /disaster|landslide|snow|earthquake|relief camp/i, category: 'Disaster Management' },
  { match: /land|encroach|eviction|gram sabha|zoning|wetland|pond/i, category: 'Land' },
  { match: /digital|internet|connectivity|broadband|telecom/i, category: 'Digital Connectivity' },
  { match: /tourism|pilgrim|tourist/i, category: 'Tourism' },
]

/** Map free-text research categories onto the controlled category list. */
export function normalizeCategory(raw: string): RealIssueCategory {
  for (const rule of CATEGORY_RULES) {
    if (rule.match.test(raw)) return rule.category
  }
  return 'Government Services'
}

const SEVERITY_BASE: Record<RealSeverity, number> = {
  Low: 25,
  Medium: 50,
  High: 75,
  Critical: 90,
}

/**
 * Transparent severity score.
 *
 * The analyst severity label carries most of the weight. Documented duration
 * (ongoing) and a confirmed event date add small amounts. Media mention volume
 * is deliberately excluded, and confidence is stored separately.
 */
export function computeSeverityScore(
  severity: RealSeverity,
  status: RealIssueStatus,
  hasEventDate: boolean,
  extraSourceCount: number,
): number {
  let score = SEVERITY_BASE[severity]
  if (status === 'Ongoing') score += 4
  if (status === 'Emerging') score += 2
  if (hasEventDate) score += 2
  score += Math.min(extraSourceCount, 2)
  return Math.min(100, score)
}

export function buildRealIssue(raw: RawRealIssue): RealWorldIssue {
  const additional = raw.extra ?? []
  const hasUrl = Boolean(raw.url && raw.url.startsWith('https://'))
  const verification: RealVerificationStatus = hasUrl
    ? raw.confidence === 'Low'
      ? 'Partially verified'
      : 'Verified'
    : 'Awaiting verification'
  const status: RealIssueStatus = raw.status ?? 'Ongoing'
  return {
    issue_id: raw.id,
    country: 'India',
    state: raw.state,
    district: raw.district?.trim() ? raw.district.trim() : null,
    city_or_locality: raw.locality?.trim() ? raw.locality.trim() : null,
    issue_title: raw.title,
    issue_category: normalizeCategory(raw.category),
    issue_description: raw.description,
    issue_status: status,
    severity: raw.severity,
    severity_score: computeSeverityScore(
      raw.severity,
      status,
      Boolean(raw.event),
      additional.length,
    ),
    first_reported_date: null,
    latest_update_date: raw.updated ?? raw.published ?? null,
    event_date: raw.event ?? null,
    publication_date: raw.published ?? null,
    source_name: raw.source,
    source_type: raw.sourceType ?? 'News',
    source_url: raw.url,
    additional_sources: additional.map((item) => ({
      source_name: item.name,
      source_type: 'News',
      source_url: item.url,
      publication_date: item.published ?? null,
    })),
    evidence_summary: raw.evidence,
    geographic_precision:
      raw.precision ??
      (raw.locality ? 'Locality' : raw.district ? 'District' : 'State'),
    latitude: raw.latitude ?? null,
    longitude: raw.longitude ?? null,
    verification_status: verification,
    confidence_level: raw.confidence ?? 'High',
    data_type: raw.dataType ?? 'verified_research',
    research_timestamp: RESEARCH_TIMESTAMP,
  }
}

/** The 28 states targeted by the research programme. */
export const INDIA_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const

export type IndiaState = (typeof INDIA_STATES)[number]

/** Union Territories are supported separately and excluded from the 28-state target. */
export const INDIA_UNION_TERRITORIES = [
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const

export const STATE_CODES: Record<string, string> = {
  'Andhra Pradesh': 'AP',
  'Arunachal Pradesh': 'AR',
  Assam: 'AS',
  Bihar: 'BR',
  Chhattisgarh: 'CG',
  Goa: 'GA',
  Gujarat: 'GJ',
  Haryana: 'HR',
  'Himachal Pradesh': 'HP',
  Jharkhand: 'JH',
  Karnataka: 'KA',
  Kerala: 'KL',
  'Madhya Pradesh': 'MP',
  Maharashtra: 'MH',
  Manipur: 'MN',
  Meghalaya: 'ML',
  Mizoram: 'MZ',
  Nagaland: 'NL',
  Odisha: 'OD',
  Punjab: 'PB',
  Rajasthan: 'RJ',
  Sikkim: 'SK',
  'Tamil Nadu': 'TN',
  Telangana: 'TS',
  Tripura: 'TR',
  'Uttar Pradesh': 'UP',
  Uttarakhand: 'UK',
  'West Bengal': 'WB',
}

export const RESEARCH_TARGETS = {
  minimumPerState: 12,
  preferredPerState: 20,
  maximumPerState: 40,
}
