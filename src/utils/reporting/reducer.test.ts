import { describe, expect, it } from 'vitest'
import { createReport, makeReference, reviewMatch, setSubmissionStatus } from './reducer'
import { emptyDraft, type ReportDraft, type ReportingState } from '@/types/reporting'

function draft(overrides: Partial<ReportDraft> = {}): ReportDraft {
  return {
    ...emptyDraft(),
    issue_category: 'Water Supply',
    description: 'No water has reached our lane for three days. Families are buying tanker water.',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Pune',
    assembly_constituency: 'Shivajinagar',
    ward: 'Ward 03',
    locality: 'Locality A',
    ...overrides,
  }
}

function emptyState(): ReportingState {
  return { submissions: [], clusters: [], matches: [], audit: [], references_seq: 0 }
}

describe('report creation', () => {
  it('creates one submission and one cluster per independent report', () => {
    const result = createReport(emptyState(), draft(), '2026-12-13T10:00:00.000Z', {
      decision: 'independent',
    })
    expect(result.state.submissions).toHaveLength(1)
    expect(result.state.clusters).toHaveLength(1)
    expect(result.submission.report_id).toMatch(/^RPT-2026-000001$/)
    expect(result.submission.reference_number).toBe('CP-RPT-2026-000001')
    expect(result.cluster.linked_report_ids).toEqual([result.submission.report_id])
    expect(result.state.references_seq).toBe(1)
  })

  it('gives every submission a private six-digit tracking PIN', () => {
    let state = emptyState()
    for (let index = 0; index < 8; index += 1) {
      state = createReport(state, draft(), '2026-12-13T10:00:00.000Z', { decision: 'independent' }).state
    }
    const pins = state.submissions.map((item) => item.tracking_token)
    expect(pins.every((pin) => /^[0-9]{6}$/.test(pin))).toBe(true)
    expect(new Set(pins).size).toBe(8)
  })

  it('gives every submission a unique reference number', () => {
    let state = emptyState()
    for (let index = 0; index < 5; index += 1) {
      state = createReport(state, draft(), '2026-12-13T10:00:00.000Z', { decision: 'independent' })
        .state
    }
    const references = new Set(state.submissions.map((item) => item.reference_number))
    expect(references.size).toBe(5)
    expect(state.submissions[4].reference_number).toBe(makeReference(2026, 5))
  })

  it('links a confirmed duplicate without losing its own text or time', () => {
    const first = createReport(emptyState(), draft(), '2026-12-01T10:00:00.000Z', {
      decision: 'independent',
    })
    const second = createReport(
      first.state,
      draft({ description: 'Our area has had no water for three days. The taps are dry.' }),
      '2026-12-13T10:00:00.000Z',
      {
        decision: 'link',
        candidateIssueId: first.cluster.issue_id,
        match: {
          candidate_issue_id: first.cluster.issue_id,
          matching_score: 82,
          geographic_score: 35,
          category_score: 20,
          description_score: 18,
          temporal_score: 9,
          level: 'locality',
          decision: 'confirmed',
        },
      },
    )
    expect(second.state.submissions).toHaveLength(2)
    expect(second.state.clusters).toHaveLength(1)
    expect(second.submission.linked_issue_id).toBe(first.cluster.issue_id)
    expect(second.submission.description).toBe('Our area has had no water for three days. The taps are dry.')
    expect(second.submission.submitted_at).toBe('2026-12-13T10:00:00.000Z')
    expect(second.state.clusters[0].total_linked_reports).toBe(2)
    expect(second.state.matches[0].decision).toBe('confirmed')
    expect(second.state.audit.some((event) => event.action === 'Linked report to existing issue')).toBe(true)
  })

  it('scenario 5: keeps 41 submissions in one cluster without inflating clusters', () => {
    const first = createReport(emptyState(), draft(), '2026-11-01T10:00:00.000Z', {
      decision: 'independent',
    })
    let state = first.state
    for (let index = 0; index < 40; index += 1) {
      state = createReport(state, draft({ description: `Repeat report number ${index + 1} about the dry taps.` }), '2026-12-13T10:00:00.000Z', {
        decision: 'link',
        candidateIssueId: first.cluster.issue_id,
      }).state
    }
    expect(state.submissions).toHaveLength(41)
    expect(state.clusters).toHaveLength(1)
    expect(state.clusters[0].total_linked_reports).toBe(41)
    expect(new Set(state.clusters[0].linked_report_ids).size).toBe(41)
  })
})

describe('analyst duplicate review', () => {
  function pendingState() {
    const owner = createReport(emptyState(), draft(), '2026-12-01T10:00:00.000Z', {
      decision: 'independent',
    })
    const incoming = createReport(owner.state, draft({ description: 'The tap water smells unusual today.' }), '2026-12-13T10:00:00.000Z', {
      decision: 'independent',
      match: {
        candidate_issue_id: owner.cluster.issue_id,
        matching_score: 48,
        geographic_score: 35,
        category_score: 20,
        description_score: 6,
        temporal_score: 9,
        level: 'locality',
        decision: 'manual_review',
      },
    })
    return { state: incoming.state, owner, incoming }
  }

  it('confirms a pending link and records the decision', () => {
    const { state, owner, incoming } = pendingState()
    const match = state.matches[0]
    const next = reviewMatch(state, match.match_id, 'confirmed', 'Same pipeline failure.', '2026-12-13T12:00:00.000Z')
    const report = next.submissions.find((item) => item.report_id === incoming.submission.report_id)!
    expect(report.linked_issue_id).toBe(owner.cluster.issue_id)
    expect(report.submission_status).toBe('Linked to Existing Issue')
    expect(next.matches[0].decision).toBe('confirmed')
    expect(next.matches[0].reviewed_by).toBe('analyst')
    expect(next.audit[0].action).toMatch(/confirmed/)
    expect(next.submissions).toHaveLength(2)
    const cluster = next.clusters.find((item) => item.issue_id === owner.cluster.issue_id)!
    expect(cluster.total_linked_reports).toBe(2)
    const emptied = next.clusters.find((item) => item.issue_id === incoming.cluster.issue_id)!
    expect(emptied.current_status).toBe('closed')
  })

  it('rejects a suggestion without deleting the submission', () => {
    const { state, incoming } = pendingState()
    const next = reviewMatch(state, state.matches[0].match_id, 'rejected', 'Different problem.', '2026-12-13T12:00:00.000Z')
    expect(next.submissions).toHaveLength(2)
    expect(next.submissions.find((item) => item.report_id === incoming.submission.report_id)?.linked_issue_id).toBeNull()
    expect(next.matches[0].decision).toBe('rejected')
  })

  it('does not silently merge a cluster that holds other reports', () => {
    const { state, owner } = pendingState()
    const extra = createReport(state, draft({ description: 'Another household without water for two days.' }), '2026-12-13T11:00:00.000Z', {
      decision: 'link',
      candidateIssueId: state.submissions[1].linked_issue_id ?? state.clusters.find((cluster) => cluster.issue_id !== owner.cluster.issue_id)!.issue_id,
    })
    const match = extra.state.matches[0]
    const next = reviewMatch(extra.state, match.match_id, 'confirmed', 'Attempted merge.', '2026-12-13T12:00:00.000Z')
    expect(next).toBe(extra.state)
    expect(next.matches[0].decision).toBe('manual_review')
  })

  it('records status changes and verification state', () => {
    const { state, incoming } = pendingState()
    const next = setSubmissionStatus(state, incoming.submission.report_id, 'Under Verification', 'Field visit planned.', '2026-12-13T12:00:00.000Z')
    const report = next.submissions.find((item) => item.report_id === incoming.submission.report_id)!
    expect(report.submission_status).toBe('Under Verification')
    expect(report.verification_status).toBe('under_verification')
    expect(next.audit[0].action).toBe('Submission status set to Under Verification')
  })
})
