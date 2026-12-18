/** Public projections of the shared citizen-reporting store. No private fields. */

import type {
  CitizenSubmission,
  ReportCategory,
  ReportIssueCluster,
  ReportingState,
} from '@/types/reporting'

export interface PublicIssue {
  issue_id: string
  issue_title: string
  category: ReportCategory
  state: string
  district: string
  city: string
  assembly_constituency: string
  ward: string
  locality: string
  general_location: string
  description_summary: string
  status: ReportIssueCluster['current_status']
  total_linked_reports: number
  first_reported_at: string
  latest_reported_at: string
  precision: ReportIssueCluster['geographic_precision']
}

export const CLUSTER_STATUS_LABEL: Record<ReportIssueCluster['current_status'], string> = {
  open: 'Open',
  in_progress: 'In progress',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
  closed: 'Closed',
}

export function publicLocation(location: ReportIssueCluster['location']): string {
  return [location.ward, location.locality, location.city, location.district, location.state]
    .filter(Boolean)
    .join(', ')
}

function summaryFor(cluster: ReportIssueCluster, submissions: CitizenSubmission[]): string {
  const linked = submissions
    .filter((submission) => submission.linked_issue_id === cluster.issue_id)
    .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
  const description = linked[0]?.description ?? cluster.issue_title
  return description.length > 220 ? `${description.slice(0, 217)}…` : description
}

export function toPublicIssue(
  cluster: ReportIssueCluster,
  submissions: CitizenSubmission[],
): PublicIssue {
  return {
    issue_id: cluster.issue_id,
    issue_title: cluster.issue_title,
    category: cluster.category,
    state: cluster.location.state,
    district: cluster.location.district,
    city: cluster.location.city,
    assembly_constituency: cluster.location.assembly_constituency,
    ward: cluster.location.ward,
    locality: cluster.location.locality,
    general_location: publicLocation(cluster.location),
    description_summary: summaryFor(cluster, submissions),
    status: cluster.current_status,
    total_linked_reports: cluster.total_linked_reports,
    first_reported_at: cluster.first_reported_at,
    latest_reported_at: cluster.latest_reported_at,
    precision: cluster.geographic_precision,
  }
}

export function publicIssues(state: ReportingState): PublicIssue[] {
  return state.clusters
    .map((cluster) => toPublicIssue(cluster, state.submissions))
    .sort((a, b) => b.latest_reported_at.localeCompare(a.latest_reported_at))
}

export function publicStats(state: ReportingState) {
  const active = state.clusters.filter(
    (cluster) => cluster.current_status !== 'resolved' && cluster.current_status !== 'closed',
  ).length
  const underReview = state.submissions.filter((submission) =>
    ['Submitted', 'Awaiting Review', 'Under Verification'].includes(submission.submission_status),
  ).length
  const resolved = state.clusters.filter(
    (cluster) => cluster.current_status === 'resolved' || cluster.current_status === 'closed',
  ).length
  return {
    totalReports: state.submissions.length,
    activeClusters: active,
    underReview,
    resolved,
  }
}

/** Public descriptions of linked reports, used on the issue detail page. */
export function publicUpdates(
  cluster: ReportIssueCluster,
  submissions: CitizenSubmission[],
  limit = 5,
): { submitted_at: string; description: string }[] {
  return submissions
    .filter((submission) => submission.linked_issue_id === cluster.issue_id)
    .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
    .slice(0, limit)
    .map((submission) => ({ submitted_at: submission.submitted_at, description: submission.description }))
}
