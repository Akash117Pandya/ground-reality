import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { formatDateTime, formatNumber } from '@/utils/format'
import { useReportingState } from '@/utils/reporting/store'
import { DuplicateReviewQueue } from './ReviewQueue'

function Metric({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
      <p className="text-2xs uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-ink">{formatNumber(value)}</p>
      <p className="mt-0.5 text-2xs text-ink-muted">{hint}</p>
    </div>
  )
}

/** Complaint Analysis intake: new submissions and the duplicate review queue. */
export function CitizenIntakePanel() {
  const state = useReportingState()
  const candidates = state.matches.filter(
    (match) => match.decision === 'pending' || match.decision === 'manual_review',
  ).length
  const recent = useMemo(
    () => [...state.submissions].sort((a, b) => b.submitted_at.localeCompare(a.submitted_at)).slice(0, 5),
    [state.submissions],
  )

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Citizen portal intake"
          subtitle="Reports from the public Report Problem form, kept separate from synthetic complaints."
          action={
            <Link to="/admin/report-management" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              Review queue <ArrowUpRight size={13} />
            </Link>
          }
        />
        <CardBody className="space-y-4">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Metric label="Submissions" value={state.submissions.length} hint="Individual citizen reports." />
            <Metric
              label="Pending verification"
              value={state.submissions.filter((item) => ['Submitted', 'Awaiting Review', 'Under Verification'].includes(item.submission_status)).length}
              hint="Awaiting analyst action."
            />
            <Metric label="Duplicate candidates" value={candidates} hint="Open suggestions to review." />
            <Metric
              label="Confirmed links"
              value={state.clusters.reduce((sum, cluster) => sum + Math.max(0, cluster.total_linked_reports - 1), 0)}
              hint="Reports joined to an existing issue."
            />
          </div>

          {recent.length === 0 ? (
            <EmptyState title="No citizen reports yet" description="New submissions from the Report Problem page appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Reference</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">District</th>
                    <th className="px-3 py-2">Submitted</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((submission) => (
                    <tr key={submission.report_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{submission.reference_number}</td>
                      <td className="px-3 py-2 text-ink">{submission.issue_category}</td>
                      <td className="px-3 py-2 text-ink-muted">{submission.location.district}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(submission.submitted_at)}</td>
                      <td className="px-3 py-2 text-ink-muted">{submission.submission_status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <DuplicateReviewQueue limit={4} />
    </div>
  )
}

/** Issue Intelligence: individual reports and unique clusters counted separately. */
export function CitizenReportingSummary() {
  const state = useReportingState()
  const linkedReports = state.submissions.filter((submission) => submission.linked_issue_id).length
  const candidates = state.matches.filter(
    (match) => match.decision === 'pending' || match.decision === 'manual_review',
  )
  const independent = state.submissions.filter((submission) => !submission.linked_issue_id).length

  return (
    <Card>
      <CardHeader
        title="Citizen reporting volume"
        subtitle="Individual submissions are shown apart from unique issue clusters."
        action={
          <Link to="/admin/report-management" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
            Manage <ArrowUpRight size={13} />
          </Link>
        }
      />
      <CardBody className="space-y-3">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
          <Metric label="Individual reports" value={state.submissions.length} hint="Every submission is kept." />
          <Metric label="Unique issue clusters" value={state.clusters.length} hint="Underlying problems." />
          <Metric label="Confirmed linked reports" value={linkedReports} hint="Added to a cluster." />
          <Metric label="Potential candidates" value={candidates.length} hint="Not yet decided." />
          <Metric label="Independent reports" value={independent} hint="Stand-alone submissions." />
        </div>
        <div className="space-y-1.5 text-2xs text-ink-muted">
          <p>
            More reports on one cluster raise reporting volume and latest activity. They do not raise the severity
            score automatically.
          </p>
          <p>
            Citizen records come from this browser&apos;s Report Problem portal. Synthetic issue records above are not
            changed by them.
          </p>
        </div>
      </CardBody>
    </Card>
  )
}

/** Geospatial: reports mapped at their stated precision, never at private addresses. */
export function CitizenReportingGeoPanel() {
  const state = useReportingState()

  const rows = useMemo(() => {
    const map = new Map<
      string,
      { district: string; state: string; reports: number; clusters: number; linked: number; candidates: number; precisions: Set<string> }
    >()
    for (const submission of state.submissions) {
      const key = `${submission.location.state}::${submission.location.district}`
      const row =
        map.get(key) ?? {
          district: submission.location.district || 'Not stated',
          state: submission.location.state,
          reports: 0,
          clusters: 0,
          linked: 0,
          candidates: 0,
          precisions: new Set<string>(),
        }
      row.reports += 1
      row.precisions.add(submission.location_precision)
      if (submission.linked_issue_id) row.linked += 1
      if (submission.duplicate_candidate_status === 'pending' || submission.duplicate_candidate_status === 'manual_review') {
        row.candidates += 1
      }
      map.set(key, row)
    }
    for (const cluster of state.clusters) {
      const key = `${cluster.location.state}::${cluster.location.district}`
      const row = map.get(key)
      if (row) row.clusters += 1
    }
    return Array.from(map.values()).sort((a, b) => b.reports - a.reports).slice(0, 8)
  }, [state.submissions, state.clusters])

  return (
    <Card>
      <CardHeader
        title="Citizen reporting geography"
        subtitle="Reports and issue clusters are aggregated by district. Exact home locations are not shown."
        action={<Badge tone="outline">{formatNumber(state.submissions.length)} reports</Badge>}
      />
      <CardBody className="space-y-3">
        {rows.length === 0 ? (
          <EmptyState title="No citizen reports yet" description="District density appears after the first submission." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">District</th>
                  <th className="px-3 py-2">State</th>
                  <th className="px-3 py-2">Reports</th>
                  <th className="px-3 py-2">Issue clusters</th>
                  <th className="px-3 py-2">Linked</th>
                  <th className="px-3 py-2">In review</th>
                  <th className="px-3 py-2">Precision</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${row.state}-${row.district}`} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 text-ink">{row.district}</td>
                    <td className="px-3 py-2 text-ink-muted">{row.state}</td>
                    <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.reports)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.clusters)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.linked)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.candidates)}</td>
                    <td className="px-3 py-2 text-2xs text-ink-muted">
                      {Array.from(row.precisions).map((value) => value.replace('_', ' ')).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="flex items-start gap-1.5 text-2xs text-ink-muted">
          <MapPin size={12} className="mt-0.5 shrink-0 text-accent" />
          No GPS coordinates or residential addresses are collected. Maps show district and locality text only.
        </p>
      </CardBody>
    </Card>
  )
}

