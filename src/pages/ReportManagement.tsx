import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Eye, GitMerge, Layers, ShieldQuestion, Users } from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { DuplicateReviewQueue } from '@/components/reporting/ReviewQueue'
import { formatDateTime, formatNumber } from '@/utils/format'
import {
  SUBMISSION_STATUSES,
  generalLocation,
  type ReportIssueCluster,
  type SubmissionStatus,
} from '@/types/reporting'
import {
  getCluster,
  logContactAccess,
  updateClusterStatus,
  updateSubmissionStatus,
  useReportingState,
} from '@/utils/reporting/store'
import { maskContact } from '@/utils/reporting/validation'
import { MatchBreakdown, scoreTone } from '@/components/reporting/MatchBreakdown'

function statusTone(status: SubmissionStatus): 'success' | 'danger' | 'info' | 'warning' | 'neutral' {
  if (status === 'Resolved' || status === 'Closed') return 'success'
  if (status === 'Rejected') return 'danger'
  if (status === 'Linked to Existing Issue') return 'info'
  if (status === 'Awaiting Review' || status === 'Under Verification') return 'warning'
  return 'neutral'
}

export default function ReportManagement() {
  const state = useReportingState()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [nextStatus, setNextStatus] = useState<SubmissionStatus>('Awaiting Review')
  const [clusterStatus, setClusterStatus] = useState<ReportIssueCluster['current_status']>('open')
  const [contactOpen, setContactOpen] = useState(false)

  const submissions = useMemo(() => {
    const query = search.trim().toLowerCase()
    return state.submissions
      .filter((submission) => {
        if (statusFilter !== 'all' && submission.submission_status !== statusFilter) return false
        if (!query) return true
        return `${submission.reference_number} ${submission.description} ${submission.location.district} ${submission.location.state} ${submission.location.locality}`
          .toLowerCase()
          .includes(query)
      })
      .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
  }, [state.submissions, search, statusFilter])

  const pendingReview = state.matches.filter(
    (match) => match.decision === 'pending' || match.decision === 'manual_review',
  ).length
  const confirmedLinks = state.matches.filter((match) => match.decision === 'confirmed').length
  const pendingVerification = state.submissions.filter((submission) =>
    ['Submitted', 'Awaiting Review', 'Under Verification'].includes(submission.submission_status),
  ).length
  const independentReports = state.submissions.filter((submission) => !submission.linked_issue_id).length

  const selected = selectedId ? state.submissions.find((item) => item.report_id === selectedId) ?? null : null
  const selectedCluster = selected ? getCluster(selected.linked_issue_id) : null
  const reportMatches = selected ? state.matches.filter((match) => match.incoming_report_id === selected.report_id) : []

  const openReport = (reportId: string, status: SubmissionStatus) => {
    const report = state.submissions.find((item) => item.report_id === reportId)
    const cluster = getCluster(report?.linked_issue_id ?? null)
    setSelectedId(reportId)
    setNote('')
    setNextStatus(status)
    setClusterStatus(cluster?.current_status ?? 'open')
    setContactOpen(false)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Report Management"
        description="Review citizen submissions, resolve duplicate suggestions and track verification. Individual reports are never deleted."
        eyebrow={
          <>
            <Badge tone="outline">Intelligence</Badge>
            <Badge tone="warning">Internal analyst view</Badge>
          </>
        }
        actions={
          <Link to="/">
            <Button variant="secondary" size="sm" icon={<ArrowLeft size={14} />}>
              Citizen portal
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Citizen submissions"
          value={formatNumber(state.submissions.length)}
          icon={<Users size={16} />}
          tone="accent"
          tooltip="Individual submissions stored in this browser."
          footnote="Never merged or deleted."
        />
        <KpiCard
          label="Pending verification"
          value={formatNumber(pendingVerification)}
          icon={<ClipboardList size={16} />}
          tone="warning"
          tooltip="Submitted, awaiting review or under verification."
          footnote="Citizen review pipeline."
        />
        <KpiCard
          label="Duplicate candidates"
          value={formatNumber(pendingReview)}
          icon={<ShieldQuestion size={16} />}
          tone="info"
          tooltip="Suggestions with no final decision."
          footnote="Analyst decision needed."
        />
        <KpiCard
          label="Confirmed links"
          value={formatNumber(confirmedLinks)}
          icon={<GitMerge size={16} />}
          tone="success"
          tooltip="Reports linked to an existing issue cluster."
          footnote="Citizen or analyst confirmed."
        />
        <KpiCard
          label="Independent reports"
          value={formatNumber(independentReports)}
          icon={<Layers size={16} />}
          tone="info"
          tooltip="Reports with no linked issue."
          footnote="Each has its own cluster."
        />
        <KpiCard
          label="Issue clusters"
          value={formatNumber(state.clusters.length)}
          icon={<Layers size={16} />}
          tone="accent"
          tooltip="Underlying issue clusters."
          footnote="One problem can hold many reports."
        />
      </div>

      <DuplicateReviewQueue />

      <Card>
        <CardHeader
          title="Citizen submissions"
          subtitle="One row per individual submission. Linking does not remove the original record."
        />
        <CardBody className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference, description or district"
              className="h-9 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent sm:col-span-2"
            />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
            >
              <option value="all">All statuses</option>
              {SUBMISSION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {submissions.length === 0 ? (
            <EmptyState title="No submissions found" description="Change the search or status filter." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Reference</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Location</th>
                    <th className="px-3 py-2">Submitted</th>
                    <th className="px-3 py-2">Duplicate</th>
                    <th className="px-3 py-2">Linked issue</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((submission) => (
                    <tr key={submission.report_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{submission.reference_number}</td>
                      <td className="px-3 py-2 text-ink">{submission.issue_category}</td>
                      <td className="px-3 py-2 text-ink-muted">
                        {[submission.location.locality, submission.location.ward, submission.location.district]
                          .filter(Boolean)
                          .join(', ')}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(submission.submitted_at)}</td>
                      <td className="px-3 py-2 text-ink-muted">{submission.duplicate_candidate_status.replace('_', ' ')}</td>
                      <td className="px-3 py-2 font-mono text-2xs text-ink-muted">{submission.linked_issue_id ?? '—'}</td>
                      <td className="px-3 py-2">
                        <Badge tone={statusTone(submission.submission_status)}>{submission.submission_status}</Badge>
                      </td>
                      <td className="px-3 py-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openReport(submission.report_id, submission.submission_status)}
                        >
                          Open
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Audit log" subtitle="Every citizen and analyst action on reporting records." />
        <CardBody>
          <ul className="space-y-2 text-xs">
            {state.audit.slice(0, 12).map((event) => (
              <li key={event.event_id} className="rounded-md border border-line bg-[#FBFCFE] p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-ink">{event.action}</span>
                  <span className="text-2xs text-ink-faint">{formatDateTime(event.timestamp)}</span>
                </div>
                <p className="mt-0.5 text-2xs text-ink-muted">
                  {event.actor} · {event.entity_type} {event.entity_id}
                  {event.note ? ` · ${event.note}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title="Citizen submission"
        description={selected?.reference_number}
        width="max-w-4xl"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setSelectedId(null)}>
              Close
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!selected) return
                if (selected.submission_status !== nextStatus) {
                  updateSubmissionStatus(selected.report_id, nextStatus, note)
                }
                if (selectedCluster && selectedCluster.current_status !== clusterStatus) {
                  updateClusterStatus(selectedCluster.issue_id, clusterStatus, note)
                }
                setSelectedId(null)
              }}
            >
              Save review
            </Button>
          </>
        }
      >
        {selected ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs uppercase tracking-wide text-ink-faint">Report</p>
                <p className="mt-1 font-semibold text-ink">{selected.issue_category}</p>
                <p className="mt-1 text-ink-muted">{selected.description}</p>
                <p className="mt-2 text-2xs text-ink-faint">
                  Landmark: {selected.landmark || 'not given'} · Precision: {selected.location_precision.replace('_', ' ')}
                </p>
                <p className="mt-1 text-2xs text-ink-faint">
                  Submitted {formatDateTime(selected.submitted_at)} ·{' '}
                  {selected.anonymous_submission ? 'Anonymous' : 'Contact provided'}
                </p>
                <p className="mt-1 text-2xs text-ink-faint">
                  First noticed: {selected.first_noticed ? formatDateTime(selected.first_noticed) : 'not given'} ·{' '}
                  {selected.ongoing ? 'Ongoing' : 'Not ongoing'}
                </p>
                {selected.additional_observations ? (
                  <p className="mt-1 text-2xs text-ink-muted">Notes: {selected.additional_observations}</p>
                ) : null}
                {selected.evidence_references.length ? (
                  <p className="mt-1 text-2xs text-ink-muted">
                    Evidence: {selected.evidence_references.map((item) => item.file_name).join(', ')}
                  </p>
                ) : null}
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs uppercase tracking-wide text-ink-faint">Location</p>
                <p className="mt-1 text-ink">{generalLocation(selected.location)}</p>
                <p className="mt-1 text-2xs text-ink-faint">
                  Assembly constituency: {selected.location.assembly_constituency || 'not given'}
                </p>
                <p className="mt-2 text-2xs uppercase tracking-wide text-ink-faint">Linked issue</p>
                {selectedCluster ? (
                  <>
                    <p className="mt-1 font-semibold text-ink">{selectedCluster.issue_title}</p>
                    <p className="mt-0.5 font-mono text-2xs text-ink-muted">{selectedCluster.issue_id}</p>
                    <p className="mt-1 text-2xs text-ink-muted">
                      {selectedCluster.total_linked_reports} linked reports ·{' '}
                      {selectedCluster.current_status.replace('_', ' ')}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-ink-muted">Independent report with its own issue cluster.</p>
                )}
              </div>
            </div>

            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-2xs uppercase tracking-wide text-ink-faint">Restricted contact details</p>
              {selected.contact ? (
                contactOpen ? (
                  <p className="mt-1 text-ink">
                    {selected.contact.name || 'No name'} · {selected.contact.phone || 'No phone'} ·{' '}
                    {selected.contact.email || 'No email'}
                  </p>
                ) : (
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <span className="text-ink-muted">
                      {selected.contact.name || 'Anonymous'} ·{' '}
                      {maskContact(selected.contact.phone || selected.contact.email)}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<Eye size={13} />}
                      onClick={() => {
                        logContactAccess(selected.report_id)
                        setContactOpen(true)
                      }}
                    >
                      Show details
                    </Button>
                  </div>
                )
              ) : (
                <p className="mt-1 text-ink-muted">No contact details were provided.</p>
              )}
              <p className="mt-1 text-2xs text-ink-faint">
                Opening contact details writes an audit entry. They are never shown in public views.
              </p>
            </div>

            {reportMatches.length ? (
              <div className="space-y-3 rounded-md border border-line p-3">
                <p className="text-2xs uppercase tracking-wide text-ink-faint">Duplicate analysis</p>
                {reportMatches.map((match) => (
                  <div key={match.match_id} className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-2xs text-ink-muted">
                        {match.match_id} → {match.candidate_issue_id}
                      </p>
                      <Badge tone={scoreTone(match.matching_score)}>{match.matching_score}</Badge>
                    </div>
                    <MatchBreakdown
                      score={match.matching_score}
                      breakdown={{
                        geographic: match.geographic_score,
                        category: match.category_score,
                        description: match.description_score,
                        temporal: match.temporal_score,
                      }}
                    />
                    <p className="text-2xs text-ink-muted">
                      Decision: {match.decision.replace('_', ' ')}
                      {match.reviewed_at ? ` · ${formatDateTime(match.reviewed_at)}` : ''}
                      {match.note ? ` · ${match.note}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-line bg-[#FBFCFE] p-3 text-2xs text-ink-muted">
                No duplicate analysis was stored for this report. The similarity check found no candidate above the
                review floor.
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-2xs font-medium uppercase tracking-wide text-ink-faint">Submission status</span>
                <select
                  value={nextStatus}
                  onChange={(event) => setNextStatus(event.target.value as SubmissionStatus)}
                  className="mt-1 h-9 w-full rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
                >
                  {SUBMISSION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-2xs font-medium uppercase tracking-wide text-ink-faint">Issue cluster status</span>
                <select
                  value={clusterStatus}
                  onChange={(event) => setClusterStatus(event.target.value as ReportIssueCluster['current_status'])}
                  disabled={!selectedCluster}
                  className="mt-1 h-9 w-full rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent disabled:opacity-60"
                >
                  {(['open', 'in_progress', 'monitoring', 'resolved', 'closed'] as const).map((status) => (
                    <option key={status} value={status}>
                      {status.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-2xs font-medium uppercase tracking-wide text-ink-faint">Review note</span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={2}
                  placeholder="Recorded in the audit log"
                  className="mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
              </label>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
