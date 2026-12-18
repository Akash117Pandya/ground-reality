import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Eye, GitMerge, ShieldQuestion, X } from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { Modal } from '@/components/common/Modal'
import { formatDateTime } from '@/utils/format'
import { generalLocation, type DuplicateMatch } from '@/types/reporting'
import { useReportingState, applyMatchReview, logContactAccess } from '@/utils/reporting/store'
import { maskContact } from '@/utils/reporting/validation'
import { MatchBreakdown, scoreTone } from './MatchBreakdown'

export function useReviewQueue() {
  const state = useReportingState()
  return useMemo(
    () =>
      state.matches
        .filter((match) => match.decision === 'pending' || match.decision === 'manual_review')
        .sort((a, b) => b.matching_score - a.matching_score),
    [state.matches],
  )
}

export function DuplicateReviewQueue({ limit }: { limit?: number }) {
  const state = useReportingState()
  const queue = useReviewQueue()
  const [selected, setSelected] = useState<DuplicateMatch | null>(null)
  const [note, setNote] = useState('')
  const [contactRevealed, setContactRevealed] = useState(false)

  const rows = limit ? queue.slice(0, limit) : queue
  const submission = selected
    ? state.submissions.find((item) => item.report_id === selected.incoming_report_id) ?? null
    : null
  const cluster = selected
    ? state.clusters.find((item) => item.issue_id === selected.candidate_issue_id) ?? null
    : null

  const decide = (decision: 'confirmed' | 'rejected' | 'manual_review') => {
    if (!selected) return
    applyMatchReview(selected.match_id, decision, note)
    setSelected(null)
    setNote('')
    setContactRevealed(false)
  }

  return (
    <Card>
      <CardHeader
        title="Duplicate review queue"
        subtitle="Incoming reports that need an analyst decision. Linking never deletes a submission."
        action={<Badge tone={queue.length ? 'warning' : 'success'}>{queue.length} open</Badge>}
      />
      <CardBody className="space-y-3">
        {rows.length === 0 ? (
          <EmptyState
            title="No reports awaiting duplicate review"
            description="Potential matches appear here when the similarity score is not strong enough to confirm automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">Match</th>
                  <th className="px-3 py-2">Incoming report</th>
                  <th className="px-3 py-2">Candidate issue</th>
                  <th className="px-3 py-2">Score</th>
                  <th className="px-3 py-2">Decision</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((match) => {
                  const report = state.submissions.find((item) => item.report_id === match.incoming_report_id)
                  const candidate = state.clusters.find((item) => item.issue_id === match.candidate_issue_id)
                  return (
                    <tr key={match.match_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink-muted">{match.match_id}</td>
                      <td className="px-3 py-2 text-ink">{report?.reference_number ?? match.incoming_report_id}</td>
                      <td className="px-3 py-2 text-ink-muted">{candidate?.issue_title ?? match.candidate_issue_id}</td>
                      <td className="px-3 py-2">
                        <Badge tone={scoreTone(match.matching_score)}>{match.matching_score}</Badge>
                      </td>
                      <td className="px-3 py-2 text-ink-muted">{match.decision.replace('_', ' ')}</td>
                      <td className="px-3 py-2">
                        <Button size="sm" variant="ghost" onClick={() => setSelected(match)}>
                          Review
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {limit && queue.length > rows.length ? (
          <Link to="/admin/report-management" className="inline-block text-xs font-medium text-accent hover:underline">
            Open the full review queue
          </Link>
        ) : null}
      </CardBody>

      <Modal
        open={Boolean(selected && submission)}
        onClose={() => {
          setSelected(null)
          setContactRevealed(false)
        }}
        title="Compare report with candidate issue"
        description={selected?.match_id}
        width="max-w-4xl"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => decide('manual_review')}>
              <ShieldQuestion size={14} /> Keep for review
            </Button>
            <Button size="sm" variant="secondary" onClick={() => decide('rejected')}>
              <X size={14} /> Reject suggestion
            </Button>
            <Button size="sm" variant="primary" onClick={() => decide('confirmed')}>
              <Check size={14} /> Confirm duplicate
            </Button>
          </>
        }
      >
        {selected && submission && cluster ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs uppercase tracking-wide text-ink-faint">Incoming report</p>
                <p className="mt-1 font-mono text-2xs text-ink-muted">{submission.reference_number}</p>
                <p className="mt-1 font-semibold text-ink">{submission.issue_category}</p>
                <p className="mt-1 text-ink-muted">{submission.description}</p>
                <p className="mt-2 text-2xs text-ink-faint">
                  {generalLocation(submission.location)} · {formatDateTime(submission.submitted_at)}
                </p>
                <p className="mt-1 text-2xs text-ink-faint">
                  Landmark: {submission.landmark || 'not given'} · Evidence files:{' '}
                  {submission.evidence_references.length}
                </p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs uppercase tracking-wide text-ink-faint">Candidate issue</p>
                <p className="mt-1 font-mono text-2xs text-ink-muted">{cluster.issue_id}</p>
                <p className="mt-1 font-semibold text-ink">{cluster.issue_title}</p>
                <p className="mt-1 text-ink-muted">{cluster.category}</p>
                <p className="mt-2 text-2xs text-ink-faint">
                  {generalLocation(cluster.location)} · {cluster.total_linked_reports} linked reports
                </p>
                <p className="mt-1 text-2xs text-ink-faint">
                  Latest activity {formatDateTime(cluster.latest_reported_at)} · status{' '}
                  {cluster.current_status.replace('_', ' ')}
                </p>
              </div>
            </div>

            <MatchBreakdown
              score={selected.matching_score}
              breakdown={{
                geographic: selected.geographic_score,
                category: selected.category_score,
                description: selected.description_score,
                temporal: selected.temporal_score,
              }}
            />

            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-2xs uppercase tracking-wide text-ink-faint">Restricted contact details</p>
              {submission.contact ? (
                contactRevealed ? (
                  <p className="mt-1 text-ink">
                    {submission.contact.name || 'No name'} · {submission.contact.phone || 'No phone'} ·{' '}
                    {submission.contact.email || 'No email'}
                  </p>
                ) : (
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <p className="text-ink-muted">
                      {submission.contact.name || 'Anonymous name'} · {maskContact(submission.contact.phone || submission.contact.email)}
                    </p>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<Eye size={13} />}
                      onClick={() => {
                        logContactAccess(submission.report_id)
                        setContactRevealed(true)
                      }}
                    >
                      Show details
                    </Button>
                  </div>
                )
              ) : (
                <p className="mt-1 text-ink-muted">Anonymous submission. No contact details were provided.</p>
              )}
              <p className="mt-1 text-2xs text-ink-faint">
                Contact details are never shown in public views. Opening them writes an audit entry.
              </p>
            </div>

            <label className="block">
              <span className="text-2xs font-medium uppercase tracking-wide text-ink-faint">Review note</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                placeholder="Reason for the decision (optional)"
                className="mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
            </label>

            {submission.linked_issue_id ? (
              <p className="rounded-md border border-line bg-[#FBFCFE] p-2.5 text-2xs text-ink-muted">
                This report is already linked to {submission.linked_issue_id}. Confirming another link would need a
                manual merge, so the action is disabled.
              </p>
            ) : null}
            {selected.decision === 'confirmed' ? (
              <p className="inline-flex items-center gap-1.5 text-2xs text-success">
                <GitMerge size={13} /> Link confirmed by {selected.reviewed_by ?? 'analyst'}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </Card>
  )
}
