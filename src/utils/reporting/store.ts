import { useSyncExternalStore } from 'react'
import type {
  CandidateAssessment,
  CitizenSubmission,
  MatchDecision,
  PublicReportView,
  ReportDraft,
  ReportIssueCluster,
  ReportingState,
  SubmissionStatus,
} from '@/types/reporting'
import { createReport, recordContactAccess, reviewMatch, setClusterStatus, setSubmissionStatus } from './reducer'
import { seedReportingState } from './seed'

const STORAGE_KEY = 'cp.reporting.state'

function load(): ReportingState {
  if (typeof window === 'undefined') return seedReportingState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ReportingState
      if (Array.isArray(parsed.submissions) && Array.isArray(parsed.clusters)) {
        // Older demo records were saved before private tracking PINs existed.
        const submissions = parsed.submissions.map((submission, index) =>
          submission.tracking_token
            ? submission
            : { ...submission, tracking_token: String(400000 + ((index * 7919) % 199999)) },
        )
        return { ...parsed, submissions }
      }
    }
  } catch {
    // Corrupt or unavailable storage falls back to the seeded demonstration state.
  }
  const seeded = seedReportingState()
  persist(seeded)
  return seeded
}

function persist(next: ReportingState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private mode or quota limits must not break reporting.
  }
}

let state: ReportingState = load()
const listeners = new Set<() => void>()

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return
    try {
      state = JSON.parse(event.newValue) as ReportingState
      listeners.forEach((listener) => listener())
    } catch {
      // Ignore malformed values written by another tab.
    }
  })
}

function commit(next: ReportingState): void {
  state = next
  persist(next)
  listeners.forEach((listener) => listener())
}

export function getReportingState(): ReportingState {
  return state
}

export function subscribeReporting(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useReportingState(): ReportingState {
  return useSyncExternalStore(subscribeReporting, getReportingState, getReportingState)
}

export interface SubmitOptions {
  decision: 'independent' | 'link'
  candidate?: CandidateAssessment | null
  now?: Date
}

export interface SubmitResult {
  reference: string
  trackingToken: string
  reportId: string
  clusterId: string
  matched: CandidateAssessment | null
  manualReview: boolean
  submittedAt: string
}

/** Stores a submission. The individual report is always preserved. */
export function submitCitizenReport(draft: ReportDraft, options: SubmitOptions): SubmitResult {
  const nowDate = options.now ?? new Date()
  const now = nowDate.toISOString()
  const candidate = options.candidate ?? null
  const linking = options.decision === 'link' && Boolean(candidate)

  const decision: MatchDecision | null = linking
    ? 'confirmed'
    : candidate
      ? candidate.requiresManualReview
        ? 'manual_review'
        : 'rejected'
      : null

  const result = createReport(state, draft, now, {
    decision: linking ? 'link' : 'independent',
    candidateIssueId: linking ? candidate!.cluster.issue_id : undefined,
    match: candidate
      ? {
          candidate_issue_id: candidate.cluster.issue_id,
          matching_score: candidate.score,
          geographic_score: candidate.breakdown.geographic,
          category_score: candidate.breakdown.category,
          description_score: candidate.breakdown.description,
          temporal_score: candidate.breakdown.temporal,
          level: candidate.level,
          decision: decision ?? 'pending',
        }
      : null,
  })

  commit(result.state)
  return {
    reference: result.submission.reference_number,
    trackingToken: result.submission.tracking_token,
    reportId: result.submission.report_id,
    clusterId: result.cluster.issue_id,
    matched: candidate,
    manualReview: !linking && Boolean(candidate?.requiresManualReview),
    submittedAt: result.submission.submitted_at,
  }
}

export function findSubmissionByReference(reference: string): CitizenSubmission | null {
  return findSubmission(reference)
}

function findSubmission(reference: string): CitizenSubmission | null {
  const normalized = reference.trim().toUpperCase()
  return (
    state.submissions.find(
      (submission) =>
        submission.reference_number.toUpperCase() === normalized ||
        submission.report_id.toUpperCase() === normalized,
    ) ?? null
  )
}

export type TrackResult =
  | { status: 'ok'; view: PublicReportView }
  | { status: 'not_found' }
  | { status: 'bad_token' }

/**
 * Public projection: excludes contact details, evidence files and internal notes.
 * The reference number alone is not enough; the private PIN must match.
 */
export function toPublicView(reference: string, token: string): TrackResult {
  const submission = findSubmission(reference)
  if (!submission) return { status: 'not_found' }
  if (submission.tracking_token !== token.trim()) return { status: 'bad_token' }
  const location = submission.location
  return {
    status: 'ok',
    view: {
      reference_number: submission.reference_number,
      issue_category: submission.issue_category,
      description: submission.description,
      general_location: [location.ward, location.locality, location.city, location.district, location.state]
        .filter(Boolean)
        .join(', '),
      submitted_at: submission.submitted_at,
      submission_status: submission.submission_status,
      linked_issue_reference: submission.linked_issue_id,
      duplicate_candidate_status: submission.duplicate_candidate_status,
    },
  }
}

export function getCluster(issueId: string | null): ReportIssueCluster | null {
  if (!issueId) return null
  return state.clusters.find((cluster) => cluster.issue_id === issueId) ?? null
}

export function submissionTimestamps(): string[] {
  return state.submissions.map((submission) => submission.submitted_at)
}

export function applyMatchReview(
  matchId: string,
  decision: 'confirmed' | 'rejected' | 'manual_review',
  note: string,
): void {
  commit(reviewMatch(state, matchId, decision, note, new Date().toISOString()))
}

export function updateSubmissionStatus(reportId: string, status: SubmissionStatus, note: string): void {
  commit(setSubmissionStatus(state, reportId, status, note, new Date().toISOString()))
}

export function updateClusterStatus(
  issueId: string,
  status: ReportIssueCluster['current_status'],
  note: string,
): void {
  commit(setClusterStatus(state, issueId, status, note, new Date().toISOString()))
}

export function logContactAccess(reportId: string): void {
  commit(recordContactAccess(state, reportId, new Date().toISOString()))
}

/** Test and demo utility: restores the seeded demonstration state. */
export function resetReportingState(): void {
  commit(seedReportingState())
}
