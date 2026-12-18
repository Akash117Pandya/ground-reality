import { issues } from '@/data'
import { citizenReports } from '@/data/reports'
import { SIMULATED_TODAY } from '@/data/activity'
import { diffDays } from '@/utils/dashboardMetrics'
import type { IssueCategory, Severity } from '@/types'

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed'
  | 'Rejected'

export interface Complaint {
  complaint_id: string
  complaint_title: string
  description: string
  issue_category: IssueCategory
  constituency_id: string
  geographic_id: string
  latitude: number
  longitude: number
  department_id: string
  department_name: string
  severity: Severity
  status: ComplaintStatus
  submitted_at: string
  resolved_at: string | null
  related_issue_id: string | null
  verification_status: string
  ward: string
  locality: string
  service_target_days: number
  status_history: ComplaintStatusHistory[]
}

export interface Department {
  department_id: string
  department_name: string
  category: string
}

export interface ComplaintStatusHistory {
  history_id: string
  complaint_id: string
  previous_status: ComplaintStatus | null
  new_status: ComplaintStatus
  changed_at: string
  change_reason: string
}

export interface ComplaintDuplicateCandidate {
  primary_complaint_id: string
  candidate_complaint_id: string
  similarity_score: number
  detection_reason: string
  geographic_distance: number
  primary_text: string
  candidate_text: string
  location_comparison: string
}

export interface ComplaintInteraction {
  status?: ComplaintStatus
  department_id?: string
  severity?: Severity
  notes: string[]
  history: ComplaintStatusHistory[]
}

const DEPARTMENTS: Department[] = [
  { department_id: 'DEPT-WATER', department_name: 'Water Supply Department', category: 'Water Supply' },
  { department_id: 'DEPT-PWD', department_name: 'Public Works Department', category: 'Road Infrastructure' },
  { department_id: 'DEPT-ELEC', department_name: 'Electricity Department', category: 'Electricity' },
  { department_id: 'DEPT-MUNI', department_name: 'Municipal Services', category: 'Waste Management' },
  { department_id: 'DEPT-HEALTH', department_name: 'Public Health Department', category: 'Healthcare' },
  { department_id: 'DEPT-EDU', department_name: 'Education Department', category: 'Education' },
  { department_id: 'DEPT-TRANS', department_name: 'Transport Department', category: 'Public Transport' },
]

const TARGETS: Record<IssueCategory, number> = {
  'Water Supply': 5,
  'Road Infrastructure': 10,
  'Traffic Congestion': 3,
  Electricity: 2,
  'Waste Management': 4,
  Healthcare: 7,
  Education: 14,
  Employment: 21,
  'Public Transport': 7,
  Sanitation: 5,
}

const STATUS_SEQUENCE: ComplaintStatus[] = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Rejected']

function hash(value: string): number {
  return value.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
}

function departmentForCategory(category: IssueCategory): Department {
  const map: Partial<Record<IssueCategory, string>> = {
    'Water Supply': 'DEPT-WATER',
    'Road Infrastructure': 'DEPT-PWD',
    'Traffic Congestion': 'DEPT-TRANS',
    Electricity: 'DEPT-ELEC',
    'Waste Management': 'DEPT-MUNI',
    Healthcare: 'DEPT-HEALTH',
    Education: 'DEPT-EDU',
    Employment: 'DEPT-EDU',
    'Public Transport': 'DEPT-TRANS',
    Sanitation: 'DEPT-MUNI',
  }
  const id = map[category] ?? 'DEPT-MUNI'
  return DEPARTMENTS.find((department) => department.department_id === id) ?? DEPARTMENTS[3]
}

function severityForReport(report: any): Severity {
  const issue = issues.find((item) => item.constituency_id === report.constituency_id && item.issue_category === (report.issue_category as IssueCategory))
  if (issue) return issue.severity
  if (report.verification_status === 'verified') return 'medium'
  return 'low'
}

function relatedIssue(report: any): string | null {
  const matches = issues.filter((issue) => issue.constituency_id === report.constituency_id && issue.issue_category === report.issue_category)
  return matches[0]?.issue_id ?? null
}

function statusForReport(report: any): ComplaintStatus {
  const index = hash(report.report_id) % STATUS_SEQUENCE.length
  return STATUS_SEQUENCE[index]
}

function resolvedAtFor(report: any, status: ComplaintStatus): string | null {
  if (status !== 'Resolved' && status !== 'Closed') return null
  const submitted = new Date(report.timestamp)
  const offset = 1 + (hash(report.report_id) % 12)
  const resolved = new Date(submitted.getTime() + offset * 86400000)
  const today = new Date(SIMULATED_TODAY)
  if (resolved > today) return report.timestamp
  return resolved.toISOString()
}

function statusHistoryFor(complaint: Omit<Complaint, 'status_history'>): ComplaintStatusHistory[] {
  const history: ComplaintStatusHistory[] = [
    {
      history_id: `${complaint.complaint_id}-H1`,
      complaint_id: complaint.complaint_id,
      previous_status: null,
      new_status: 'Submitted',
      changed_at: complaint.submitted_at,
      change_reason: 'Complaint submitted through synthetic portal.',
    },
  ]
  if (complaint.status !== 'Submitted') {
    history.push({
      history_id: `${complaint.complaint_id}-H2`,
      complaint_id: complaint.complaint_id,
      previous_status: 'Submitted',
      new_status: complaint.status,
      changed_at: complaint.resolved_at ?? complaint.submitted_at,
      change_reason: 'Status updated in synthetic workflow.',
    })
  }
  return history
}

export function complaintsFromReports(reports: any[]): Complaint[] {
  return reports.map((report) => {
    const department = departmentForCategory(report.issue_category as IssueCategory)
    const status = statusForReport(report)
    const resolvedAt = resolvedAtFor(report as any, status)
    const base: Omit<Complaint, 'status_history'> = {
      complaint_id: report.report_id,
      complaint_title: `${report.issue_category} complaint in ${report.ward}`,
      description: report.description,
      issue_category: report.issue_category,
      constituency_id: report.constituency_id,
      geographic_id: relatedIssue(report) ?? `${report.constituency_id}-${report.ward}`,
      latitude: report.latitude,
      longitude: report.longitude,
      department_id: department.department_id,
      department_name: department.department_name,
      severity: severityForReport(report),
      status,
      submitted_at: report.timestamp,
      resolved_at: resolvedAt,
      related_issue_id: relatedIssue(report),
      verification_status: report.verification_status,
      ward: report.ward,
      locality: report.ward,
      service_target_days: TARGETS[report.issue_category as IssueCategory],
    }
    return { ...base, status_history: statusHistoryFor(base) }
  })
}

export function applyInteraction(complaint: Complaint, interaction?: ComplaintInteraction): Complaint {
  if (!interaction) return complaint
  const status = interaction.status ?? complaint.status
  const department = DEPARTMENTS.find((item) => item.department_id === interaction.department_id)
  const severity = interaction.severity ?? complaint.severity
  const resolvedAt = status === 'Resolved' || status === 'Closed'
    ? complaint.resolved_at ?? complaint.submitted_at
    : null
  return {
    ...complaint,
    status,
    department_id: interaction.department_id ?? complaint.department_id,
    department_name: department?.department_name ?? complaint.department_name,
    severity,
    resolved_at: resolvedAt,
    status_history: [...complaint.status_history, ...interaction.history],
  }
}

export function departmentList(): Department[] {
  return DEPARTMENTS
}

export function severityRank(severity: Severity): number {
  return { low: 1, medium: 2, high: 3, critical: 4 }[severity]
}

export function averageResolutionDays(complaints: Complaint[]): number | null {
  const resolved = complaints.filter((complaint) => complaint.resolved_at)
  if (resolved.length === 0) return null
  const total = resolved.reduce((sum, complaint) => sum + diffDays(complaint.submitted_at.slice(0, 10), complaint.resolved_at!.slice(0, 10)), 0)
  return Math.round((total / resolved.length) * 10) / 10
}

export function medianResolutionDays(complaints: Complaint[]): number | null {
  const values = complaints.filter((complaint) => complaint.resolved_at).map((complaint) => diffDays(complaint.submitted_at.slice(0, 10), complaint.resolved_at!.slice(0, 10))).sort((a, b) => a - b)
  if (values.length === 0) return null
  const mid = Math.floor(values.length / 2)
  return values.length % 2 === 0 ? (values[mid - 1] + values[mid]) / 2 : values[mid]
}

export function overdueComplaints(complaints: Complaint[], endKey: string): Complaint[] {
  return complaints.filter((complaint) => {
    if (complaint.status === 'Resolved' || complaint.status === 'Closed' || complaint.status === 'Rejected') return false
    const days = diffDays(complaint.submitted_at.slice(0, 10), endKey)
    return days > complaint.service_target_days
  })
}

export function duplicateCandidates(complaints: Complaint[]): ComplaintDuplicateCandidate[] {
  const candidates: ComplaintDuplicateCandidate[] = []
  for (let i = 0; i < complaints.length; i += 1) {
    for (let j = i + 1; j < complaints.length; j += 1) {
      const left = complaints[i]
      const right = complaints[j]
      const leftTokens = new Set(left.description.toLowerCase().split(/[^a-z]+/).filter((token) => token.length > 2))
      const rightTokens = new Set(right.description.toLowerCase().split(/[^a-z]+/).filter((token) => token.length > 2))
      const intersection = Array.from(leftTokens).filter((token) => rightTokens.has(token)).length
      const union = new Set([...leftTokens, ...rightTokens]).size
      const textScore = union === 0 ? 0 : intersection / union
      const categoryScore = left.issue_category === right.issue_category ? 0.25 : 0
      const distance = Math.hypot(left.latitude - right.latitude, left.longitude - right.longitude) * 111
      const geoScore = distance <= 5 ? 0.2 : distance <= 15 ? 0.1 : 0
      const days = Math.abs(diffDays(left.submitted_at.slice(0, 10), right.submitted_at.slice(0, 10)))
      const timeScore = days <= 7 ? 0.15 : days <= 30 ? 0.05 : 0
      const score = Math.min(1, textScore + categoryScore + geoScore + timeScore)
      if (score >= 0.35) {
        candidates.push({
          primary_complaint_id: left.complaint_id,
          candidate_complaint_id: right.complaint_id,
          similarity_score: score,
          detection_reason: left.issue_category === right.issue_category ? 'Similar category and overlapping complaint text.' : 'Overlapping complaint text.',
          geographic_distance: Math.round(distance * 10) / 10,
          primary_text: left.description,
          candidate_text: right.description,
          location_comparison: `${left.ward} vs ${right.ward}`,
        })
      }
    }
  }
  return candidates.sort((a, b) => b.similarity_score - a.similarity_score).slice(0, 20)
}

export function issueAssociations(complaints: Complaint[]) {
  const counts = new Map<string, number>()
  for (const complaint of complaints) {
    if (complaint.related_issue_id) counts.set(complaint.related_issue_id, (counts.get(complaint.related_issue_id) ?? 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([issueId, count]) => {
      const issue = issues.find((item) => item.issue_id === issueId)
      return {
        issue_id: issueId,
        issue_title: issue?.issue_title ?? issueId,
        issue_category: issue?.issue_category ?? 'Unknown',
        constituency_id: issue?.constituency_id ?? '',
        severity: issue?.severity ?? 'medium',
        status: issue?.status ?? 'open',
        complaint_count: count,
      }
    })
    .sort((a, b) => b.complaint_count - a.complaint_count)
}

export function complaintsToActivityRecords(complaints: Complaint[]): any[] {
  return complaints.map((complaint) => ({
    record_id: complaint.complaint_id,
    issue_id: complaint.related_issue_id ?? complaint.complaint_id,
    constituency_id: complaint.constituency_id,
    issue_category: complaint.issue_category,
    ward: complaint.ward,
    source_type: 'complaint',
    title: complaint.complaint_title,
    description: complaint.description,
    timestamp: complaint.submitted_at,
    verification_status: complaint.verification_status,
    resolution_status: complaint.status === 'Resolved' || complaint.status === 'Closed' ? 'resolved' : complaint.status === 'In Progress' ? 'in_progress' : 'open',
    data_provenance: 'simulated',
  }))
}

export { citizenReports }