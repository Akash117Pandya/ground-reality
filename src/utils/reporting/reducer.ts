/** Pure state transitions for citizen reporting. No storage or React here. */

import {
  locationPrecision,
  type AuditEvent,
  type CitizenSubmission,
  type DuplicateCandidateStatus,
  type DuplicateMatch,
  type MatchDecision,
  type MatchLevel,
  type ReportDraft,
  type ReportIssueCluster,
  type ReportingState,
  type SubmissionStatus,
} from '@/types/reporting'

function pad(value: number, length: number): string {
  return String(value).padStart(length, '0')
}

export function makeReference(year: number, sequence: number): string {
  return `CP-RPT-${year}-${pad(sequence, 6)}`
}

export function makeReportId(year: number, sequence: number): string {
  return `RPT-${year}-${pad(sequence, 6)}`
}

export function makeIssueId(year: number, count: number): string {
  return `ISS-${year}-${pad(count + 1, 4)}`
}

/** Six-digit private tracking PIN. Generated in the browser for this prototype. */
export function makeTrackingToken(): string {
  const values = new Uint32Array(1)
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) crypto.getRandomValues(values)
  else values[0] = Math.floor(Math.random() * 900000)
  return String(100000 + (values[0] % 900000))
}

export function clusterTitle(description: string): string {
  const firstSentence = description.split(/[.!?]/)[0]?.trim() || description.trim()
  const short = firstSentence.length > 90 ? `${firstSentence.slice(0, 87)}…` : firstSentence
  return short.charAt(0).toUpperCase() + short.slice(1)
}

function audit(
  state: ReportingState,
  event: Omit<AuditEvent, 'event_id' | 'timestamp'> & { timestamp?: string },
): AuditEvent[] {
  return [
    {
      event_id: `AUD-${Date.now()}-${state.audit.length + 1}`,
      timestamp: event.timestamp ?? new Date().toISOString(),
      actor: event.actor,
      action: event.action,
      entity_type: event.entity_type,
      entity_id: event.entity_id,
      note: event.note,
    },
    ...state.audit,
  ]
}

export function reportingPeriods(submissions: CitizenSubmission[], issueId: string): number {
  const months = new Set(
    submissions
      .filter((submission) => submission.linked_issue_id === issueId)
      .map((submission) => submission.submitted_at.slice(0, 7)),
  )
  return months.size
}

export interface CreateReportOptions {
  decision: 'independent' | 'link'
  candidateIssueId?: string
  match?: {
    candidate_issue_id: string
    matching_score: number
    geographic_score: number
    category_score: number
    description_score: number
    temporal_score: number
    level: MatchLevel
    decision: MatchDecision
  } | null
}

export interface CreateReportResult {
  state: ReportingState
  submission: CitizenSubmission
  cluster: ReportIssueCluster
  match: DuplicateMatch | null
}

function submissionFromDraft(
  draft: ReportDraft,
  options: {
    reportId: string
    reference: string
    trackingToken: string
    now: string
    linkedIssueId: string | null
    duplicateStatus: DuplicateCandidateStatus
    status: SubmissionStatus
  },
): CitizenSubmission {
  const location = {
    state: draft.state.trim(),
    district: draft.district.trim(),
    city: draft.city.trim(),
    assembly_constituency: draft.assembly_constituency.trim(),
    ward: draft.ward.trim(),
    locality: draft.locality.trim(),
  }
  const hasContact =
    !draft.anonymous_submission &&
    Boolean(draft.contact_name.trim() || draft.contact_phone.trim() || draft.contact_email.trim())

  return {
    report_id: options.reportId,
    reference_number: options.reference,
    tracking_token: options.trackingToken,
    issue_category: draft.issue_category as CitizenSubmission['issue_category'],
    description: draft.description.trim(),
    location,
    location_precision: locationPrecision(location),
    landmark: draft.landmark.trim(),
    submitted_at: options.now,
    evidence_references: draft.evidence,
    anonymous_submission: !hasContact,
    contact: hasContact
      ? {
          name: draft.contact_name.trim(),
          phone: draft.contact_phone.trim(),
          email: draft.contact_email.trim(),
        }
      : null,
    first_noticed: draft.first_noticed || null,
    ongoing: draft.ongoing,
    additional_observations: draft.additional_observations.trim(),
    verification_status: 'unverified',
    duplicate_candidate_status: options.duplicateStatus,
    linked_issue_id: options.linkedIssueId,
    submission_status: options.status,
    source: 'citizen_portal',
  }
}

/** Creates one preserved submission and either links it or opens a new cluster. */
export function createReport(
  state: ReportingState,
  draft: ReportDraft,
  now: string,
  options: CreateReportOptions,
): CreateReportResult {
  const sequence = state.references_seq + 1
  const year = Number(now.slice(0, 4)) || new Date(now).getUTCFullYear()
  const reportId = makeReportId(year, sequence)
  const reference = makeReference(year, sequence)
  const candidate = options.candidateIssueId
    ? state.clusters.find((cluster) => cluster.issue_id === options.candidateIssueId)
    : undefined

  const linking = options.decision === 'link' && Boolean(candidate)
  let duplicateStatus: DuplicateCandidateStatus = 'none'
  if (linking) duplicateStatus = 'confirmed'
  else if (options.match?.decision === 'manual_review') duplicateStatus = 'manual_review'
  else if (options.match) duplicateStatus = 'rejected'

  const submission = submissionFromDraft(draft, {
    reportId,
    reference,
    trackingToken: makeTrackingToken(),
    now,
    linkedIssueId: linking ? candidate!.issue_id : null,
    duplicateStatus,
    status: linking ? 'Linked to Existing Issue' : 'Submitted',
  })

  let cluster: ReportIssueCluster
  let clusters = state.clusters

  if (linking && candidate) {
    cluster = {
      ...candidate,
      latest_reported_at: now,
      total_linked_reports: candidate.total_linked_reports + 1,
      linked_report_ids: [...candidate.linked_report_ids, reportId],
    }
    clusters = state.clusters.map((item) => (item.issue_id === cluster.issue_id ? cluster : item))
  } else {
    cluster = {
      issue_id: makeIssueId(year, state.clusters.filter((item) => item.issue_id.startsWith(`ISS-${year}-`)).length),
      issue_title: clusterTitle(draft.description),
      category: draft.issue_category as CitizenSubmission['issue_category'],
      location: submission.location,
      geographic_precision: submission.location_precision,
      first_reported_at: now,
      latest_reported_at: now,
      total_linked_reports: 1,
      distinct_reporting_periods: 1,
      severity_score: 0,
      current_status: 'open',
      created_by: 'citizen',
      linked_report_ids: [reportId],
    }
    clusters = [...state.clusters, cluster]
  }

  const submissions = [...state.submissions, submission]
  cluster = {
    ...cluster,
    distinct_reporting_periods: Math.max(1, reportingPeriods(submissions, cluster.issue_id)),
  }
  clusters = clusters.map((item) => (item.issue_id === cluster.issue_id ? cluster : item))

  let match: DuplicateMatch | null = null
  let matches = state.matches
  if (options.match) {
    match = {
      match_id: `DUP-${year}-${pad(state.matches.length + 1, 5)}`,
      incoming_report_id: reportId,
      candidate_issue_id: options.match.candidate_issue_id,
      matching_score: options.match.matching_score,
      geographic_score: options.match.geographic_score,
      category_score: options.match.category_score,
      description_score: options.match.description_score,
      temporal_score: options.match.temporal_score,
      decision: options.match.decision,
      reviewed_at: options.match.decision === 'pending' ? null : now,
      reviewed_by: options.match.decision === 'pending' ? null : 'citizen',
      note: '',
      created_at: now,
    }
    matches = [match, ...state.matches]
  }

  return {
    state: {
      submissions,
      clusters,
      matches,
      audit: audit(state, {
        actor: 'citizen',
        action: linking ? 'Linked report to existing issue' : 'Created independent issue cluster',
        entity_type: 'report',
        entity_id: reportId,
        note: linking
          ? `Citizen chose to add the report to ${candidate!.issue_id}.`
          : 'Citizen confirmed this is a separate problem.',
        timestamp: now,
      }),
      references_seq: sequence,
    },
    submission,
    cluster,
    match,
  }
}

/** Analyst decision on a pending duplicate suggestion. */
export function reviewMatch(
  state: ReportingState,
  matchId: string,
  decision: 'confirmed' | 'rejected' | 'manual_review',
  note: string,
  now: string,
  actor: 'analyst' | 'citizen' | 'system' = 'analyst',
): ReportingState {
  const match = state.matches.find((item) => item.match_id === matchId)
  if (!match) return state
  const submission = state.submissions.find((item) => item.report_id === match.incoming_report_id)
  if (!submission) return state

  let clusters = state.clusters
  let submissions = state.submissions

  if (decision === 'confirmed') {
    const candidate = state.clusters.find((cluster) => cluster.issue_id === match.candidate_issue_id)
    if (candidate) {
      const ownedCluster = state.clusters.find(
        (cluster) => cluster.issue_id !== candidate.issue_id && cluster.linked_report_ids.includes(submission.report_id),
      )
      const canMove = !ownedCluster || ownedCluster.linked_report_ids.length === 1
      // A cluster that holds other reports is never merged silently.
      if (!canMove) return state
      {
        if (ownedCluster) {
          clusters = clusters.map((cluster) =>
            cluster.issue_id === ownedCluster.issue_id
              ? { ...cluster, current_status: 'closed', linked_report_ids: [], total_linked_reports: 0 }
              : cluster,
          )
        }
        const updated = {
          ...candidate,
          latest_reported_at: now,
          total_linked_reports: candidate.total_linked_reports + 1,
          linked_report_ids: [...candidate.linked_report_ids, submission.report_id],
        }
        clusters = clusters.map((cluster) => (cluster.issue_id === updated.issue_id ? updated : cluster))
        submissions = state.submissions.map((item) =>
          item.report_id === submission.report_id
            ? {
                ...item,
                linked_issue_id: candidate.issue_id,
                duplicate_candidate_status: 'confirmed' as const,
                submission_status: 'Linked to Existing Issue' as const,
              }
            : item,
        )
      }
    }
  }

  return {
    ...state,
    submissions,
    clusters,
    matches: state.matches.map((item) =>
      item.match_id === matchId
        ? {
            ...item,
            decision,
            reviewed_at: now,
            reviewed_by: actor,
            note: note || item.note,
          }
        : item,
    ),
    audit: audit(state, {
      actor,
      action: `Duplicate suggestion ${decision}`,
      entity_type: 'match',
      entity_id: matchId,
      note: note || `Report ${submission.reference_number} reviewed with ${match.candidate_issue_id}.`,
      timestamp: now,
    }),
  }
}

export function setSubmissionStatus(
  state: ReportingState,
  reportId: string,
  status: SubmissionStatus,
  note: string,
  now: string,
): ReportingState {
  const submission = state.submissions.find((item) => item.report_id === reportId)
  if (!submission) return state
  return {
    ...state,
    submissions: state.submissions.map((item) =>
      item.report_id === reportId
        ? {
            ...item,
            submission_status: status,
            verification_status:
              status === 'Under Verification'
                ? 'under_verification'
                : status === 'Resolved' || status === 'Closed'
                  ? 'verified'
                  : status === 'Rejected'
                    ? 'rejected'
                    : item.verification_status,
          }
        : item,
    ),
    audit: audit(state, {
      actor: 'analyst',
      action: `Submission status set to ${status}`,
      entity_type: 'report',
      entity_id: reportId,
      note,
      timestamp: now,
    }),
  }
}

export function setClusterStatus(
  state: ReportingState,
  issueId: string,
  status: ReportIssueCluster['current_status'],
  note: string,
  now: string,
): ReportingState {
  if (!state.clusters.some((cluster) => cluster.issue_id === issueId)) return state
  return {
    ...state,
    clusters: state.clusters.map((cluster) =>
      cluster.issue_id === issueId ? { ...cluster, current_status: status } : cluster,
    ),
    audit: audit(state, {
      actor: 'analyst',
      action: `Issue cluster status set to ${status}`,
      entity_type: 'cluster',
      entity_id: issueId,
      note,
      timestamp: now,
    }),
  }
}

export function recordContactAccess(
  state: ReportingState,
  reportId: string,
  now: string,
): ReportingState {
  return {
    ...state,
    audit: audit(state, {
      actor: 'analyst',
      action: 'Viewed restricted contact details',
      entity_type: 'report',
      entity_id: reportId,
      note: 'Contact details are restricted to analysts and are not shown in public views.',
      timestamp: now,
    }),
  }
}
