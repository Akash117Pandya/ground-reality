/** Shared types for the Report Problem portal and its duplicate-detection workflow. */

export const REPORT_CATEGORIES = [
  'Water Supply',
  'Electricity',
  'Roads and Potholes',
  'Traffic Congestion',
  'Public Transport',
  'Healthcare',
  'Education',
  'Waste Management',
  'Sanitation and Drainage',
  'Flooding and Waterlogging',
  'Air Pollution',
  'Environmental Concerns',
  'Public Infrastructure',
  'Government Service Delivery',
  'Other Civic Issues',
] as const

export type ReportCategory = (typeof REPORT_CATEGORIES)[number]

export const INDIA_STATE_OPTIONS = [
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
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const

export type LocationPrecision =
  | 'locality'
  | 'ward'
  | 'assembly_constituency'
  | 'city'
  | 'district'
  | 'state'

export const LOCATION_PRECISION_LABEL: Record<LocationPrecision, string> = {
  locality: 'Locality',
  ward: 'Ward',
  assembly_constituency: 'Assembly constituency',
  city: 'City or town',
  district: 'District',
  state: 'State only',
}

export interface ReportLocation {
  state: string
  district: string
  city: string
  assembly_constituency: string
  ward: string
  locality: string
}

export interface EvidenceReference {
  evidence_id: string
  file_name: string
  file_type: string
  file_size: number
  uploaded_at: string
}

export interface ReporterContact {
  name: string
  phone: string
  email: string
}

export type SubmissionStatus =
  | 'Submitted'
  | 'Awaiting Review'
  | 'Under Verification'
  | 'Linked to Existing Issue'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed'
  | 'Rejected'

export const SUBMISSION_STATUSES: SubmissionStatus[] = [
  'Submitted',
  'Awaiting Review',
  'Under Verification',
  'Linked to Existing Issue',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
  'Rejected',
]

export type VerificationStatus = 'unverified' | 'under_verification' | 'verified' | 'rejected'

export type DuplicateCandidateStatus =
  | 'none'
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'manual_review'

export type MatchDecision = 'pending' | 'confirmed' | 'rejected' | 'manual_review'

export type ClusterStatus = 'open' | 'in_progress' | 'monitoring' | 'resolved' | 'closed'

export interface CitizenSubmission {
  report_id: string
  reference_number: string
  /** Private 6-digit PIN. Required with the reference number for public tracking. */
  tracking_token: string
  issue_category: ReportCategory
  description: string
  location: ReportLocation
  location_precision: LocationPrecision
  landmark: string
  submitted_at: string
  evidence_references: EvidenceReference[]
  anonymous_submission: boolean
  contact: ReporterContact | null
  first_noticed: string | null
  ongoing: boolean
  additional_observations: string
  verification_status: VerificationStatus
  duplicate_candidate_status: DuplicateCandidateStatus
  linked_issue_id: string | null
  submission_status: SubmissionStatus
  source: 'citizen_portal' | 'seed'
}

export interface ReportIssueCluster {
  issue_id: string
  issue_title: string
  category: ReportCategory
  location: ReportLocation
  geographic_precision: LocationPrecision
  first_reported_at: string
  latest_reported_at: string
  total_linked_reports: number
  distinct_reporting_periods: number
  severity_score: number
  current_status: ClusterStatus
  created_by: 'seed' | 'citizen' | 'analyst'
  linked_report_ids: string[]
}

export interface DuplicateMatch {
  match_id: string
  incoming_report_id: string
  candidate_issue_id: string
  matching_score: number
  geographic_score: number
  category_score: number
  description_score: number
  temporal_score: number
  decision: MatchDecision
  reviewed_at: string | null
  reviewed_by: string | null
  note: string
  created_at: string
}

export type MatchLevel = 'locality' | 'ward' | 'city' | 'assembly_constituency' | 'district' | 'state' | 'none'

export interface MatchWeights {
  geographic: number
  category: number
  description: number
  temporal: number
}

export interface CandidateAssessment {
  cluster: ReportIssueCluster
  score: number
  breakdown: {
    geographic: number
    category: number
    description: number
    temporal: number
  }
  level: MatchLevel
  label: 'Very strong match' | 'Strong potential match' | 'Possible related issue' | 'Insufficient evidence'
  reasons: string[]
  requiresManualReview: boolean
}

export interface AuditEvent {
  event_id: string
  timestamp: string
  actor: 'citizen' | 'analyst' | 'system'
  action: string
  entity_type: 'report' | 'cluster' | 'match'
  entity_id: string
  note: string
}

export interface ReportingState {
  submissions: CitizenSubmission[]
  clusters: ReportIssueCluster[]
  matches: DuplicateMatch[]
  audit: AuditEvent[]
  references_seq: number
}

export interface ReportDraft {
  issue_category: ReportCategory | ''
  description: string
  state: string
  district: string
  city: string
  assembly_constituency: string
  ward: string
  locality: string
  landmark: string
  first_noticed: string
  ongoing: boolean
  additional_observations: string
  anonymous_submission: boolean
  contact_name: string
  contact_phone: string
  contact_email: string
  evidence: EvidenceReference[]
}

export function emptyDraft(): ReportDraft {
  return {
    issue_category: '',
    description: '',
    state: '',
    district: '',
    city: '',
    assembly_constituency: '',
    ward: '',
    locality: '',
    landmark: '',
    first_noticed: '',
    ongoing: true,
    additional_observations: '',
    anonymous_submission: true,
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    evidence: [],
  }
}

export function locationPrecision(location: ReportLocation): LocationPrecision {
  if (location.locality.trim()) return 'locality'
  if (location.ward.trim()) return 'ward'
  if (location.assembly_constituency.trim()) return 'assembly_constituency'
  if (location.city.trim()) return 'city'
  if (location.district.trim()) return 'district'
  return 'state'
}

export function generalLocation(location: ReportLocation): string {
  const parts = [location.locality, location.ward, location.city, location.district, location.state]
  return parts.filter(Boolean).join(', ')
}

/** Read-only view of a report for the public tracker. Contact details are excluded. */
export interface PublicReportView {
  reference_number: string
  issue_category: ReportCategory
  description: string
  general_location: string
  submitted_at: string
  submission_status: SubmissionStatus
  linked_issue_reference: string | null
  duplicate_candidate_status: DuplicateCandidateStatus
}
