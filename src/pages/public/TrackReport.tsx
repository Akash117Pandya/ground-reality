import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Info, Search, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { formatDate, formatDateTime } from '@/utils/format'
import { toPublicView, useReportingState } from '@/utils/reporting/store'
import type { PublicReportView } from '@/types/reporting'

const STEPS = [
  'Submitted',
  'Awaiting Review',
  'Under Verification',
  'Assigned',
  'In Progress',
  'Resolved',
] as const

export default function TrackReport() {
  const state = useReportingState()
  const [reference, setReference] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [found, setFound] = useState<PublicReportView | null>(null)

  const myReports = useMemo(
    () => state.submissions.filter((item) => item.source === 'citizen_portal').slice(-5).reverse(),
    [state.submissions],
  )

  const lookup = (value: string, token: string) => {
    const trimmed = value.trim()
    if (!trimmed) {
      setError('Enter the reference number from your confirmation message.')
      setFound(null)
      return
    }
    if (!token.trim()) {
      setError('Enter the private tracking PIN from your confirmation message.')
      setFound(null)
      return
    }
    const result = toPublicView(trimmed, token)
    if (result.status === 'not_found') {
      setError('No report matches that reference number in this browser.')
      setFound(null)
      return
    }
    if (result.status === 'bad_token') {
      setError('The tracking PIN does not match this reference number.')
      setFound(null)
      return
    }
    setError('')
    setFound(result.view)
  }

  const currentStep = found
    ? found.submission_status === 'Linked to Existing Issue'
      ? 3
      : found.submission_status === 'Resolved' || found.submission_status === 'Closed' || found.submission_status === 'Rejected'
        ? 5
        : Math.max(0, STEPS.indexOf(found.submission_status as (typeof STEPS)[number]))
    : 0

  return (
    <div className="space-y-5">
      <div className="max-w-2xl">
        <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.01em] text-ink">Track Your Report</h1>
        <p className="mt-1.5 text-sm leading-6 text-ink-muted">
          Enter the reference number and the private tracking PIN from your confirmation message to see the public
          status of the report.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Report reference" subtitle="Example format: CP-RPT-2026-000001" />
            <CardBody className="space-y-4">
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  lookup(reference, pin)
                }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    value={reference}
                    onChange={(event) => {
                      setReference(event.target.value)
                      setError('')
                    }}
                    aria-label="Report reference number"
                    placeholder="CP-RPT-2026-000001"
                    className="h-10 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>
                <div className="sm:w-32">
                  <input
                    value={pin}
                    onChange={(event) => {
                      setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                      setError('')
                    }}
                    inputMode="numeric"
                    aria-label="Tracking PIN"
                    placeholder="6-digit PIN"
                    className="h-10 w-full rounded-md border border-line bg-white px-3 text-sm tracking-widest text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>
                <Button type="submit" variant="primary" size="md" icon={<Search size={14} />}>
                  Check status
                </Button>
              </form>
              {error ? (
                <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                  {error}
                </p>
              ) : null}

              {found ? (
                <div className="space-y-4">
                  <div className="rounded-md border border-line bg-[#FBFCFE] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs text-ink">{found.reference_number}</p>
                      <Badge tone={found.submission_status === 'Rejected' ? 'danger' : found.submission_status === 'Resolved' || found.submission_status === 'Closed' ? 'success' : 'info'}>
                        {found.submission_status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">{found.issue_category}</p>
                    <p className="mt-1 text-xs leading-5 text-ink-muted">{found.description}</p>
                    <p className="mt-2 text-2xs text-ink-faint">
                      {found.general_location} · submitted {formatDateTime(found.submitted_at)}
                    </p>
                    {found.linked_issue_reference ? (
                      <p className="mt-2 text-2xs text-ink-muted">
                        Linked issue:{' '}
                        <Link to={`/existing-problems/${found.linked_issue_reference}`} className="font-mono text-accent hover:underline">
                          {found.linked_issue_reference}
                        </Link>
                      </p>
                    ) : null}
                  </div>

                  <ol className="space-y-3">
                    {STEPS.map((step, index) => {
                      const active = index <= currentStep && found.submission_status !== 'Rejected'
                      return (
                        <li key={step} className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                              active ? 'border-accent bg-accent text-white' : 'border-line bg-white text-ink-faint'
                            }`}
                          >
                            {active ? <CheckCircle2 size={11} /> : index + 1}
                          </span>
                          <div>
                            <p className={`text-xs ${active ? 'font-semibold text-ink' : 'text-ink-muted'}`}>{step}</p>
                            {index === 0 ? (
                              <p className="text-2xs text-ink-faint">Received on {formatDate(found.submitted_at)}</p>
                            ) : null}
                          </div>
                        </li>
                      )
                    })}
                  </ol>

                  {found.submission_status === 'Rejected' ? (
                    <p className="rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                      This report was reviewed and rejected. The original submission is still kept on record.
                    </p>
                  ) : null}

                  <p className="flex items-start gap-1.5 text-2xs text-ink-muted">
                    <ShieldCheck size={12} className="mt-0.5 shrink-0 text-accent" />
                    The public status shows only the category, general location and progress. Contact details, evidence
                    files and analyst notes are never shown.
                  </p>
                </div>
              ) : null}
            </CardBody>
          </Card>

          <div className="rounded-card border border-warning/30 bg-warning-soft p-4 text-xs text-ink">
            <p className="flex items-start gap-2">
              <Info size={14} className="mt-0.5 shrink-0" />
              <span>
                <span className="font-semibold">Prototype access note.</span> The reference number and PIN are checked in
                this browser. A production system needs a server-verified token or an OTP to the optional contact
                channel before it shows a report.
              </span>
            </p>
          </div>
        </div>

        <Card>
                        <CardHeader title="Reports from this browser" subtitle="Recent submissions saved locally, including their PINs." />
          <CardBody className="space-y-2">
            {myReports.length === 0 ? (
              <p className="text-xs text-ink-muted">
                No reports have been submitted from this browser yet.{' '}
                <Link to="/report-problem" className="font-medium text-accent hover:underline">
                  Report a problem
                </Link>
                .
              </p>
            ) : (
              myReports.map((submission) => (
                <button
                  key={submission.report_id}
                  type="button"
                  onClick={() => {
                    setReference(submission.reference_number)
                    setPin(submission.tracking_token)
                    lookup(submission.reference_number, submission.tracking_token)
                  }}
                  className="block w-full rounded-md border border-line bg-[#FBFCFE] p-2.5 text-left transition-colors hover:border-[#CFD8E4] hover:bg-white"
                >
                  <span className="block font-mono text-2xs text-ink-muted">{submission.reference_number}</span>
                  <span className="mt-0.5 block truncate text-xs text-ink">{submission.issue_category}</span>
                  <span className="mt-0.5 block text-2xs text-ink-faint">{formatDate(submission.submitted_at)}</span>
                </button>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
