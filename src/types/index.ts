export type IssueCategory =
  | 'Water Supply'
  | 'Road Infrastructure'
  | 'Traffic Congestion'
  | 'Electricity'
  | 'Waste Management'
  | 'Healthcare'
  | 'Education'
  | 'Employment'
  | 'Public Transport'
  | 'Sanitation'

export type Severity = 'low' | 'medium' | 'high' | 'critical'

export type IssueStatus = 'open' | 'in_progress' | 'resolved' | 'monitoring'

export type SourceType =
  | 'social_media'
  | 'news'
  | 'complaint_portal'
  | 'citizen_app'
  | 'government_dataset'

export type VerificationStatus = 'unverified' | 'community_verified' | 'verified' | 'rejected'

export type Sentiment = 'positive' | 'neutral' | 'negative'

export type TrendDirection = 'up' | 'down' | 'flat'

export type ConstituencyLevel = 'state' | 'district' | 'parliamentary' | 'assembly' | 'ward'

/** Fictional, synthetic constituency record. */
export interface Constituency {
  constituency_id: string
  constituency_name: string
  state: string
  district: string
  constituency_code: string
  boundary_reference: string
  level: ConstituencyLevel
  /** Leaflet-ready centre point for future map views. */
  centroid: { latitude: number; longitude: number }
  population_estimate: number
  ward_count: number
  /** Marks synthetic demonstration data in the UI. */
  data_provenance: 'simulated'
}

export interface Issue {
  issue_id: string
  constituency_id: string
  issue_category: IssueCategory
  issue_title: string
  description: string
  severity: Severity
  status: IssueStatus
  report_count: number
  first_detected: string
  last_updated: string
  trend_direction: TrendDirection
  ward: string
  latitude: number
  longitude: number
}

export interface CitizenReport {
  report_id: string
  source_type: SourceType
  issue_category: IssueCategory
  description: string
  latitude: number
  longitude: number
  constituency_id: string
  timestamp: string
  verification_status: VerificationStatus
  ward: string
}

export interface NewsRecord {
  news_id: string
  headline: string
  source: string
  publication_date: string
  issue_category: IssueCategory
  location: string
  constituency_id: string
  sentiment: Sentiment
  summary: string
}

export type GeographicType =
  | 'country'
  | 'state'
  | 'district'
  | 'assembly_constituency'
  | 'ward'
  | 'locality'

/** One node in the fictional demonstration geography. */
export interface GeographicEntity {
  geographic_id: string
  geographic_name: string
  geographic_type: GeographicType
  parent_geographic_id: string | null
  latitude: number
  longitude: number
  constituency_id?: string
  ward_name?: string
  locality_index?: number
  data_provenance: 'simulated'
}

/** One issue marker, aggregated from raw synthetic records. */
export interface IssueLocation {
  location_id: string
  issue_id: string
  latitude: number
  longitude: number
  geographic_id: string
  report_count: number
  severity: Severity
  timestamp: string
  issue_category: IssueCategory
  issue_title: string
  ward: string
  constituency_id: string
  first_reported: string
  last_updated: string
  verification_status: VerificationStatus
}

/** One geographic cluster calculated from issue locations. */
export interface GeographicHotspot {
  hotspot_id: string
  hotspot_name: string
  dominant_issue: IssueCategory
  center_latitude: number
  center_longitude: number
  total_reports: number
  unique_issue_count: number
  severity_breakdown: Record<Severity, number>
  ward: string
  constituency_name: string
  trend_direction: 'up' | 'down' | 'flat'
  trend_percent: number
  /** Supporting synthetic records for the detail panel and export. */
  records?: ActivityRecord[]
}

export type ActivitySource = 'complaint' | 'social' | 'news' | 'citizen'

export type ResolutionStatus = 'open' | 'in_progress' | 'resolved'

/**
 * One synthetic public report, mention or feedback record.
 * The Command Center uses this single dataset for every count and chart.
 */
export interface ActivityRecord {
  record_id: string
  issue_id: string
  constituency_id: string
  issue_category: IssueCategory
  ward: string
  source_type: ActivitySource
  title: string
  description: string
  timestamp: string
  verification_status: VerificationStatus
  resolution_status: ResolutionStatus
  data_provenance: 'simulated'
}

export type IssueLifecycleStatus =
  | 'newly_detected'
  | 'under_investigation'
  | 'acknowledged'
  | 'in_progress'
  | 'resolved'
  | 'closed'

export interface SeverityWeights {
  volume: number
  growth: number
  persistence: number
  geographic: number
  reliability: number
}

export interface IssueSeverity {
  severity_score: number
  volume_score: number
  growth_score: number
  persistence_score: number
  geographic_score: number
  reliability_score: number
}

export interface IssueTrend {
  issue_category: IssueCategory
  reporting_date: string
  report_count: number
  historical_baseline: number
  percentage_change: number
}

export interface DuplicateCandidate {
  primary_cluster_id: string
  candidate_cluster_id: string
  similarity_score: number
  geographic_distance: number
  detection_reason: string
  text_similarity: number
  category_match: number
  temporal_proximity: number
  primary_title: string
  candidate_title: string
  primary_location: string
  candidate_location: string
}

export interface IssueCluster {
  cluster_id: string
  issue_id: string
  issue_title: string
  issue_category: IssueCategory
  constituency_id: string
  constituency_name: string
  district: string
  ward: string
  latitude: number
  longitude: number
  description: string
  report_ids: string[]
  raw_mention_count: number
  unique_record_count: number
  severity_score: number
  severity_label: Severity
  base_severity: Severity
  severity: IssueSeverity
  status: IssueLifecycleStatus
  base_status: IssueLifecycleStatus
  first_detected: string
  last_updated: string
  recent_reports: number
  baseline_reports: number
  growth_percent: number
  trend_direction: TrendDirection
  source_counts: Record<ActivitySource, number>
  top_ward: string
  top_ward_share: number
  ward_counts: { name: string; count: number }[]
  locality_counts: { id: string; name: string; count: number; ward: string }[]
  top_locality: { id: string; name: string; count: number; ward: string } | null
  supporting_record_ids: string[]
}

export interface IssueLifecycleEvent {
  event_id: string
  status: IssueLifecycleStatus
  note: string
  timestamp: string
}

export interface AIInsight {
  insight_id: string
  constituency_id: string
  insight_type: 'emerging_issue' | 'trend' | 'anomaly' | 'summary' | 'duplicate_cluster'
  summary: string
  confidence_score: number
  supporting_record_ids: string[]
  generated_at: string
}

/** Standard envelope for every future API response. */
export interface ApiResponse<T> {
  data: T
  meta: {
    simulated: boolean
    generated_at: string
    total?: number
  }
}

export type NavGroupKey = 'overview' | 'geographic' | 'issue' | 'ai' | 'dataops' | 'reporting'

export interface NavItem {
  key: string
  label: string
  path: string
  icon: string
  description: string
  group: NavGroupKey
  /** Scope indicator: modules included in the current product scope. */
  inScope: boolean
}

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
}
