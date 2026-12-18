import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarClock, MapPin, Megaphone } from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { formatDate, formatDateTime, formatNumber } from '@/utils/format'
import { useReportingState } from '@/utils/reporting/store'
import {
  CLUSTER_STATUS_LABEL,
  publicIssues,
  publicLocation,
  publicUpdates,
} from '@/utils/reporting/publicData'

const TIMELINE = ['Open', 'In progress', 'Resolved', 'Closed'] as const

function statusTone(status: string): 'success' | 'info' | 'warning' | 'neutral' {
  if (status === 'resolved' || status === 'closed') return 'success'
  if (status === 'in_progress') return 'info'
  if (status === 'monitoring') return 'warning'
  return 'neutral'
}

export default function IssueDetail() {
  const { issueId } = useParams()
  const state = useReportingState()
  const cluster = state.clusters.find((item) => item.issue_id === issueId)
  const issue = publicIssues(state).find((item) => item.issue_id === issueId)

  useEffect(() => {
    document.title = 'Ground Reality | See what\'s happening in your neighbourhood.'
  }, [cluster])

  if (!cluster || !issue) {
    return (
      <div className="rounded-card border border-line bg-white p-6 shadow-card">
        <EmptyState
          title="This public issue was not found"
          description="The reference may be incorrect, or the issue is not available for public view."
        />
        <div className="mt-4 flex justify-center">
          <Link to="/existing-problems">
            <Button variant="secondary" size="sm" icon={<ArrowLeft size={14} />}>
              Back to existing problems
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const linked = state.submissions
    .filter((submission) => submission.linked_issue_id === cluster.issue_id)
    .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))
  const updates = publicUpdates(cluster, state.submissions)
  const stepIndex =
    cluster.current_status === 'resolved'
      ? 2
      : cluster.current_status === 'closed'
        ? 3
        : cluster.current_status === 'in_progress'
          ? 1
          : 0

  return (
    <div className="space-y-5">
      <Link to="/existing-problems" className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
        <ArrowLeft size={13} /> Back to existing problems
      </Link>

      <div className="rounded-card border border-line bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="outline">{issue.category}</Badge>
          <Badge tone={statusTone(issue.status)}>{CLUSTER_STATUS_LABEL[issue.status]}</Badge>
          <span className="font-mono text-2xs text-ink-faint">{issue.issue_id}</span>
        </div>
        <h1 className="mt-2 text-xl font-semibold leading-7 text-ink sm:text-2xl">{cluster.issue_title}</h1>
        <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-muted">
          <MapPin size={14} className="mt-0.5 shrink-0 text-accent" />
          {publicLocation(cluster.location)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
          <span>
            <span className="font-semibold tabular-nums text-ink">{formatNumber(cluster.total_linked_reports)}</span>{' '}
            supporting reports
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock size={13} /> First reported {formatDate(cluster.first_reported_at)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock size={13} /> Latest activity {formatDate(cluster.latest_reported_at)}
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link to={`/report-problem?issue=${encodeURIComponent(cluster.issue_id)}`}>
            <Button variant="primary" size="md" icon={<Megaphone size={15} />}>
              Report a Similar Problem
            </Button>
          </Link>
          <Link to="/track-report">
            <Button variant="secondary" size="md" icon={<ArrowRight size={15} />}>
              Track my report
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Issue overview" subtitle="Approved public information only." />
          <CardBody className="space-y-3">
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-2xs uppercase tracking-wide text-ink-faint">Reported problem</p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink">{issue.description_summary}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-faint">Category</p>
                <p className="mt-1 font-medium text-ink">{issue.category}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-faint">Current status</p>
                <p className="mt-1 font-medium text-ink">{CLUSTER_STATUS_LABEL[issue.status]}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-faint">Supporting reports</p>
                <p className="mt-1 font-medium tabular-nums text-ink">{formatNumber(cluster.total_linked_reports)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-faint">Location precision</p>
                <p className="mt-1 font-medium capitalize text-ink">{issue.precision.replace('_', ' ')}</p>
              </div>
            </div>
            <p className="text-2xs text-ink-faint">
              This page does not show reporter identities, contact details, exact addresses, uploaded files or internal
              analyst notes.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Public status timeline" subtitle="Based on the recorded issue status." />
          <CardBody>
            <ol className="space-y-3">
              {TIMELINE.map((step, index) => {
                const active = index <= stepIndex
                return (
                  <li key={step} className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                        active ? 'border-accent bg-accent text-white' : 'border-line bg-white text-ink-faint'
                      }`}
                    >
                      {active ? '✓' : index + 1}
                    </span>
                    <div>
                      <p className={`text-xs ${active ? 'font-semibold text-ink' : 'text-ink-muted'}`}>{step}</p>
                      {index === 0 ? (
                        <p className="text-2xs text-ink-faint">First reported {formatDate(cluster.first_reported_at)}</p>
                      ) : null}
                      {index === stepIndex && index > 0 ? (
                        <p className="text-2xs text-ink-faint">Updated {formatDate(cluster.latest_reported_at)}</p>
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ol>
            <p className="mt-3 text-2xs text-ink-faint">
              Status changes are made by administrators. This demonstration shows the current recorded status only.
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Latest public updates"
          subtitle="Recent linked reports. Contact details and evidence files are excluded."
          action={<Badge tone="outline">{formatNumber(updates.length)} shown</Badge>}
        />
        <CardBody>
          {updates.length === 0 ? (
            <p className="text-xs text-ink-muted">No public updates are available for this issue.</p>
          ) : (
            <ul className="space-y-2">
              {updates.map((update) => (
                <li key={`${update.submitted_at}-${update.description.slice(0, 12)}`} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <p className="text-2xs text-ink-faint">{formatDateTime(update.submitted_at)}</p>
                  <p className="mt-1 text-xs leading-5 text-ink">{update.description}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-2xs text-ink-faint">{formatNumber(linked.length)} individual reports are linked to this public issue.</p>
        </CardBody>
      </Card>
    </div>
  )
}
