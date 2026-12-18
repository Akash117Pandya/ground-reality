import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileText,
  GitMerge,
  Info,
  MapPin,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import {
  INDIA_STATE_OPTIONS,
  REPORT_CATEGORIES,
  emptyDraft,
  generalLocation,
  locationPrecision,
  type CandidateAssessment,
  type PublicReportView,
  type ReportCategory,
  type ReportDraft,
} from '@/types/reporting'
import { formatDate, formatDateTime, formatNumber } from '@/utils/format'
import { findDuplicateCandidates, MATCH_THRESHOLDS } from '@/utils/reporting/duplicateEngine'
import {
  findSubmissionByReference,
  submitCitizenReport,
  toPublicView,
  useReportingState,
  type SubmitResult,
} from '@/utils/reporting/store'
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  MAX_EVIDENCE_FILES,
  OBSERVATIONS_MAX,
  generateToken,
  hasErrors,
  isLikelySpam,
  isRateLimited,
  validateDraft,
  validateEvidenceFile,
  type FieldErrors,
} from '@/utils/reporting/validation'
import { MatchBreakdown } from '@/components/reporting/MatchBreakdown'
import { SubmissionExperience } from '@/components/reporting/SubmissionExperience'
import { SarcasticIntake } from '@/components/reporting/SarcasticIntake'

const STATUS_STEPS = [
  'Submitted',
  'Awaiting Review',
  'Under Verification',
  'Assigned',
  'In Progress',
  'Resolved',
] as const

function StepBadge({ step }: { step: number }) {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-2xs font-semibold text-white">
      {step}
    </span>
  )
}

function FieldLabel({ htmlFor, children, required }: { htmlFor: string; children: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-ink">
      {children} {required ? <span className="text-danger">*</span> : <span className="text-ink-faint">(optional)</span>}
    </label>
  )
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="mt-1 flex items-start gap-1.5 text-2xs text-danger">
      <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {message}
    </p>
  )
}

const inputClass =
  'h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/15'

export default function ReportProblem() {
  const state = useReportingState()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const prefillId = searchParams.get('issue')
  const [view, setView] = useState<'submit' | 'track'>('submit')
  const [draft, setDraft] = useState<ReportDraft>(emptyDraft)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [candidates, setCandidates] = useState<CandidateAssessment[] | null>(null)
  const [reviewing, setReviewing] = useState<CandidateAssessment | null>(null)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // A ref blocks repeat clicks before state updates paint, and stays set until a new form starts.
  const submittingRef = useRef(false)
  const savedRef = useRef(false)
  const [duplicateCheckRan, setDuplicateCheckRan] = useState(true)
  const [jokeOpen, setJokeOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [trackInput, setTrackInput] = useState('')
  const [trackPin, setTrackPin] = useState('')
  const [trackError, setTrackError] = useState('')
  const [tracked, setTracked] = useState<PublicReportView | null>(null)

  const myReferences = useMemo(
    () => state.submissions.filter((item) => item.source === 'citizen_portal').slice(-5).reverse(),
    [state.submissions],
  )

  // "Report a Similar Problem" copies the public issue category and area.
  useEffect(() => {
    if (!prefillId) return
    const cluster = state.clusters.find((item) => item.issue_id === prefillId)
    if (!cluster) return
    setDraft((previous) => ({
      ...previous,
      issue_category: cluster.category,
      state: cluster.location.state,
      district: cluster.location.district,
      city: cluster.location.city,
      assembly_constituency: cluster.location.assembly_constituency,
      ward: cluster.location.ward,
      locality: cluster.location.locality,
    }))
    // Runs once per shared issue link; the citizen edits the fields afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillId])

  const update = <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      const next = { ...previous }
      delete (next as Record<string, string | undefined>)[key]
      return next
    })
    setMessage('')
  }

  const resetForm = () => {
    setDraft(emptyDraft())
    setErrors({})
    setCandidates(null)
    setResult(null)
    setDuplicateCheckRan(true)
    setJokeOpen(false)
    setMessage('')
    savedRef.current = false
  }

  const addEvidence = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return
    const accepted = [...draft.evidence]
    const problems: string[] = []
    for (const file of files) {
      if (accepted.length >= MAX_EVIDENCE_FILES) {
        problems.push(`You can attach up to ${MAX_EVIDENCE_FILES} files.`)
        break
      }
      const problem = validateEvidenceFile(file)
      if (problem) {
        problems.push(problem)
        continue
      }
      accepted.push({
        evidence_id: `EV-${generateToken(6)}`,
        file_name: file.name,
        file_type: file.type,
        file_size: file.size,
        uploaded_at: new Date().toISOString(),
      })
    }
    update('evidence', accepted)
    if (problems.length) setErrors((previous) => ({ ...previous, evidence: problems.join(' ') }))
  }

  /**
   * Saves the report, checks that it can be read back, and only then lets the
   * intake experience start. A failure keeps the form contents for a retry.
   */
  const completeSubmission = (
    decision: 'link' | 'independent',
    candidate: CandidateAssessment | null,
    checkRan: boolean,
  ) => {
    if (submittingRef.current || savedRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    setMessage('')
    try {
      const outcome = submitCitizenReport(draft, { decision, candidate })
      if (!findSubmissionByReference(outcome.reference)) {
        throw new Error('Saved report could not be read back')
      }
      setDuplicateCheckRan(checkRan)
      setCandidates(null)
      setResult(outcome)
      savedRef.current = true
    } catch {
      setMessage('Your report could not be saved. Nothing was sent. Your details are still in the form, so you can try again.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const handleSubmit = () => {
    if (submittingRef.current || savedRef.current || result) return
    const found = validateDraft(draft)
    setErrors(found)
    if (hasErrors(found)) {
      setMessage('Check the highlighted fields before you submit.')
      return
    }
    if (isRateLimited(state.submissions.map((item) => item.submitted_at))) {
      setMessage('You have sent several reports in a short time. Please wait a few minutes and try again.')
      return
    }
    if (isLikelySpam(state.submissions, draft.description)) {
      setMessage('This text was submitted from this browser a moment ago. Change the description if it is a new problem.')
      return
    }

    const now = new Date()
    let assessments: CandidateAssessment[] = []
    let checkRan = true
    try {
      assessments = findDuplicateCandidates(
        {
          issue_category: draft.issue_category as ReportCategory,
          description: draft.description,
          location: {
            state: draft.state,
            district: draft.district,
            city: draft.city,
            assembly_constituency: draft.assembly_constituency,
            ward: draft.ward,
            locality: draft.locality,
          },
          submitted_at: now.toISOString(),
        },
        state.clusters,
      )
    } catch {
      // A failed similarity check must not block a valid submission. The
      // success screen then reports the check as unavailable.
      checkRan = false
      assessments = []
    }

    const best = assessments[0]
    if (checkRan && best && best.score >= MATCH_THRESHOLDS.possible) {
      setCandidates(assessments)
      setMessage('')
      return
    }

    completeSubmission('independent', checkRan && best?.requiresManualReview ? best : null, checkRan)
  }

  const decide = (decision: 'link' | 'independent') => {
    if (!candidates?.length || submitting) return
    completeSubmission(decision, candidates[0], true)
  }

  const lookup = (reference: string, pin: string) => {
    const trimmed = reference.trim()
    if (!trimmed) {
      setTrackError('Enter the reference number from your submission.')
      setTracked(null)
      return
    }
    const result = toPublicView(trimmed, pin)
    if (result.status === 'not_found') {
      setTrackError('No report matches that reference number in this browser.')
      setTracked(null)
      return
    }
    if (result.status === 'bad_token') {
      setTrackError('The tracking PIN does not match this reference number.')
      setTracked(null)
      return
    }
    setTrackError('')
    setTracked(result.view)
  }

  const currentStep = tracked
    ? tracked.submission_status === 'Linked to Existing Issue'
      ? 3
      : tracked.submission_status === 'Resolved'
        ? 5
        : tracked.submission_status === 'Closed' || tracked.submission_status === 'Rejected'
          ? 5
          : Math.max(0, STATUS_STEPS.indexOf(tracked.submission_status as (typeof STATUS_STEPS)[number]))
    : 0

  return (
    <div className="space-y-5">
      <PageHeader
        title="Report a Problem"
        description="Help us identify public issues affecting your community. Submit a report with its location and supporting details."
        eyebrow={
          <>
            <Badge tone="outline">Citizen portal</Badge>
            <Badge tone="accent">Public access</Badge>
          </>
        }
        actions={
          <div className="inline-flex rounded-md border border-line bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('submit')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${view === 'submit' ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink'}`}
            >
              Submit a report
            </button>
            <button
              type="button"
              onClick={() => setView('track')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${view === 'track' ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink'}`}
            >
              Track a report
            </button>
          </div>
        }
      />

      {view === 'track' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="xl:col-span-2">
                                <CardHeader title="Report tracking" subtitle="Use the reference number and the private PIN from your confirmation screen." />
            <CardBody className="space-y-4">
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  lookup(trackInput, trackPin)
                }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    value={trackInput}
                    onChange={(event) => {
                      setTrackInput(event.target.value)
                      setTrackError('')
                    }}
                    aria-label="Reference number"
                    placeholder="CP-RPT-2026-000001"
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <div className="sm:w-32">
                  <input
                    value={trackPin}
                    onChange={(event) => {
                      setTrackPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                      setTrackError('')
                    }}
                    inputMode="numeric"
                    aria-label="Tracking PIN"
                    placeholder="PIN"
                    className={inputClass}
                  />
                </div>
                <Button type="submit" variant="primary" size="md" icon={<Search size={14} />}>
                  Check status
                </Button>
              </form>
              {trackError ? <ErrorText message={trackError} /> : null}

              {tracked ? (
                <div className="space-y-4">
                  <div className="rounded-md border border-line bg-[#FBFCFE] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs text-ink">{tracked.reference_number}</p>
                      <Badge tone={tracked.submission_status === 'Rejected' ? 'danger' : tracked.submission_status === 'Resolved' ? 'success' : 'info'}>
                        {tracked.submission_status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">{tracked.issue_category}</p>
                    <p className="mt-1 text-xs text-ink-muted">{tracked.description}</p>
                    <p className="mt-2 text-2xs text-ink-faint">
                      {tracked.general_location} · submitted {formatDateTime(tracked.submitted_at)}
                    </p>
                    {tracked.linked_issue_reference ? (
                      <p className="mt-2 text-2xs text-ink-muted">
                        Linked issue: <span className="font-mono">{tracked.linked_issue_reference}</span>
                      </p>
                    ) : null}
                  </div>

                  <ol className="space-y-3">
                    {STATUS_STEPS.map((step, index) => {
                      const active = index <= currentStep && tracked.submission_status !== 'Rejected'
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
                              <p className="text-2xs text-ink-faint">Received on {formatDate(tracked.submitted_at)}</p>
                            ) : null}
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                  {tracked.submission_status === 'Rejected' ? (
                    <p className="rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                      This report was rejected after review. The original submission stays on record.
                    </p>
                  ) : null}
                  <p className="text-2xs text-ink-faint">
                    Public tracking shows only the status, category and general location. Contact details and analyst
                    notes are never shown.
                  </p>
                </div>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Reports from this browser" subtitle="Saved locally for this demonstration." />
            <CardBody className="space-y-2">
              {myReferences.length === 0 ? (
                <p className="text-xs text-ink-muted">No reports have been submitted from this browser yet.</p>
              ) : (
                myReferences.map((submission) => (
                  <button
                    key={submission.report_id}
                    type="button"
                    onClick={() => {
                      setTrackInput(submission.reference_number)
                      setTrackPin(submission.tracking_token)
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
      ) : candidates?.length ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card>
            <CardHeader
              title="We found a potentially similar problem reported in your selected area."
              subtitle="Your report has not been submitted yet. Choose how to continue."
            />
            <CardBody className="space-y-4">
              <div className="rounded-md border border-accent/30 bg-accent-soft/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{candidates[0].cluster.issue_title}</p>
                  <Badge tone="outline">{candidates[0].cluster.issue_id}</Badge>
                </div>
                <p className="mt-1 text-2xs text-ink-muted">
                  {candidates[0].cluster.category} · {generalLocation(candidates[0].cluster.location)}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-2xs text-ink-muted sm:grid-cols-4">
                  <div>
                    <p className="text-ink-faint">Status</p>
                    <p className="mt-0.5 font-medium text-ink">{candidates[0].cluster.current_status.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-ink-faint">Reports</p>
                    <p className="mt-0.5 font-medium text-ink">{formatNumber(candidates[0].cluster.total_linked_reports)}</p>
                  </div>
                  <div>
                    <p className="text-ink-faint">Reporting periods</p>
                    <p className="mt-0.5 font-medium text-ink">{candidates[0].cluster.distinct_reporting_periods}</p>
                  </div>
                  <div>
                    <p className="text-ink-faint">Last updated</p>
                    <p className="mt-0.5 font-medium text-ink">{formatDate(candidates[0].cluster.latest_reported_at)}</p>
                  </div>
                </div>
              </div>

              <MatchBreakdown
                score={candidates[0].score}
                breakdown={candidates[0].breakdown}
                reasons={candidates[0].reasons}
              />

              {candidates.length > 1 ? (
                <p className="text-2xs text-ink-muted">
                  {candidates.length - 1} other possible {candidates.length - 1 === 1 ? 'cluster was' : 'clusters were'}{' '}
                  also checked. Only the best match is shown here.
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => decide('link')}
                  loading={submitting}
                  disabled={submitting}
                  className="justify-center"
                >
                  Add my report to this issue
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => decide('independent')}
                  disabled={submitting}
                  className="justify-center"
                >
                  This is a different problem
                </Button>
                <Button variant="ghost" size="md" onClick={() => setReviewing(candidates[0])} className="justify-center">
                  Review existing issue
                </Button>
              </div>
              <p className="text-2xs text-ink-faint">
                Adding your report keeps your own description and time. It increases the reporting activity of the
                existing issue but never removes your submission.
              </p>
            </CardBody>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            <Card>
              <CardHeader
                title="Tell us about the problem"
                subtitle="Four short sections. Required fields are marked with an asterisk."
              />
              <CardBody className="space-y-6">
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <StepBadge step={1} />
                    <h3 className="text-sm font-semibold text-ink">Issue category</h3>
                  </div>
                  <div>
                    <FieldLabel htmlFor="category" required>
                      What is the problem about?
                    </FieldLabel>
                    <select
                      id="category"
                      value={draft.issue_category}
                      onChange={(event) => update('issue_category', event.target.value as ReportDraft['issue_category'])}
                      className={inputClass}
                    >
                      <option value="">Select a category</option>
                      {REPORT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <ErrorText message={errors.category} />
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <StepBadge step={2} />
                    <h3 className="text-sm font-semibold text-ink">Describe the problem</h3>
                  </div>
                  <div>
                    <FieldLabel htmlFor="description" required>
                      What is happening, how long has it been happening, and what is the impact?
                    </FieldLabel>
                    <textarea
                      id="description"
                      value={draft.description}
                      onChange={(event) => update('description', event.target.value)}
                      rows={5}
                      maxLength={DESCRIPTION_MAX}
                      placeholder="For example: No water has reached our lane for three days. Families are buying water from tankers."
                      className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/15"
                    />
                    <div className="mt-1 flex items-center justify-between text-2xs text-ink-faint">
                      <span>{DESCRIPTION_MIN} to {DESCRIPTION_MAX} characters</span>
                      <span className="tabular-nums">
                        {draft.description.length} / {DESCRIPTION_MAX}
                      </span>
                    </div>
                    <ErrorText message={errors.description} />
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <StepBadge step={3} />
                    <h3 className="text-sm font-semibold text-ink">Where is it happening?</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="state" required>
                        State or union territory
                      </FieldLabel>
                      <select
                        id="state"
                        value={draft.state}
                        onChange={(event) => update('state', event.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select state</option>
                        {INDIA_STATE_OPTIONS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ErrorText message={errors.state} />
                    </div>
                    <div>
                      <FieldLabel htmlFor="district" required>
                        District
                      </FieldLabel>
                      <input
                        id="district"
                        value={draft.district}
                        onChange={(event) => update('district', event.target.value)}
                        placeholder="District name"
                        className={inputClass}
                      />
                      <ErrorText message={errors.district} />
                    </div>
                    <div>
                      <FieldLabel htmlFor="city">City or town</FieldLabel>
                      <input
                        id="city"
                        value={draft.city}
                        onChange={(event) => update('city', event.target.value)}
                        placeholder="City or town"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="ac">Assembly constituency</FieldLabel>
                      <input
                        id="ac"
                        value={draft.assembly_constituency}
                        onChange={(event) => update('assembly_constituency', event.target.value)}
                        placeholder="If you know it"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="ward">Ward</FieldLabel>
                      <input
                        id="ward"
                        value={draft.ward}
                        onChange={(event) => update('ward', event.target.value)}
                        placeholder="Ward number or name"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="locality">Locality or neighbourhood</FieldLabel>
                      <input
                        id="locality"
                        value={draft.locality}
                        onChange={(event) => update('locality', event.target.value)}
                        placeholder="Locality name"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <ErrorText message={errors.area} />
                  <div>
                    <FieldLabel htmlFor="landmark">Nearby landmark or location description</FieldLabel>
                    <input
                      id="landmark"
                      value={draft.landmark}
                      onChange={(event) => update('landmark', event.target.value)}
                      placeholder="For example: opposite the government school"
                      className={inputClass}
                    />
                  </div>
                  <p className="flex items-start gap-1.5 text-2xs text-ink-muted">
                    <MapPin size={12} className="mt-0.5 shrink-0 text-accent" />
                    We do not ask for exact GPS coordinates. A district plus city, ward or locality is enough.
                  </p>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <StepBadge step={4} />
                    <h3 className="text-sm font-semibold text-ink">Supporting evidence and details</h3>
                  </div>
                  <div>
                    <FieldLabel htmlFor="evidence">Photographs or documents</FieldLabel>
                    <label
                      htmlFor="evidence"
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-line bg-[#FBFCFE] px-3 py-6 text-xs text-ink-muted transition-colors hover:border-accent/50"
                    >
                      <Upload size={15} className="text-accent" />
                      Add up to {MAX_EVIDENCE_FILES} files (JPG, PNG, WebP or PDF, 5 MB each)
                    </label>
                    <input
                      id="evidence"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={addEvidence}
                      className="sr-only"
                    />
                    <ErrorText message={errors.evidence} />
                    {draft.evidence.length ? (
                      <ul className="mt-2 space-y-1.5">
                        {draft.evidence.map((file) => (
                          <li
                            key={file.evidence_id}
                            className="flex items-center justify-between gap-2 rounded-md border border-line bg-white px-3 py-2 text-2xs"
                          >
                            <span className="flex min-w-0 items-center gap-2 text-ink">
                              <Paperclip size={12} className="shrink-0 text-ink-faint" />
                              <span className="truncate">{file.file_name}</span>
                              <span className="shrink-0 text-ink-faint">{(file.file_size / 1024).toFixed(0)} KB</span>
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${file.file_name}`}
                              onClick={() =>
                                update(
                                  'evidence',
                                  draft.evidence.filter((item) => item.evidence_id !== file.evidence_id),
                                )
                              }
                              className="rounded p-1 text-ink-faint hover:bg-[#F1F5F9] hover:text-danger"
                            >
                              <Trash2 size={13} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="mt-1 text-2xs text-ink-faint">
                      Only the file name, type and size are stored in this demonstration. Files are never opened or
                      executed.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="first-noticed">Date first noticed</FieldLabel>
                      <input
                        id="first-noticed"
                        type="date"
                        value={draft.first_noticed}
                        onChange={(event) => update('first_noticed', event.target.value)}
                        className={inputClass}
                      />
                      <ErrorText message={errors.firstNoticed} />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 text-xs text-ink">
                        <input
                          type="checkbox"
                          checked={draft.ongoing}
                          onChange={(event) => update('ongoing', event.target.checked)}
                          className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
                        />
                        The problem is still ongoing
                      </label>
                    </div>
                  </div>
                  <div>
                    <FieldLabel htmlFor="observations">Additional observations</FieldLabel>
                    <textarea
                      id="observations"
                      value={draft.additional_observations}
                      onChange={(event) => update('additional_observations', event.target.value)}
                      rows={2}
                      maxLength={OBSERVATIONS_MAX}
                      placeholder="Anything else that may help the review"
                      className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/15"
                    />
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <StepBadge step={5} />
                    <h3 className="text-sm font-semibold text-ink">Contact information</h3>
                  </div>
                  <label className="flex items-start gap-2 text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={draft.anonymous_submission}
                      onChange={(event) => update('anonymous_submission', event.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-line text-accent focus:ring-accent"
                    />
                    <span>
                      Submit anonymously
                      <span className="mt-0.5 block text-2xs text-ink-muted">
                        Uncheck this only if you want an analyst to contact you about the report.
                      </span>
                    </span>
                  </label>
                  {!draft.anonymous_submission ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <FieldLabel htmlFor="contact-name">Name</FieldLabel>
                        <input
                          id="contact-name"
                          value={draft.contact_name}
                          onChange={(event) => update('contact_name', event.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="contact-phone">Phone</FieldLabel>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={draft.contact_phone}
                          onChange={(event) => update('contact_phone', event.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                        <input
                          id="contact-email"
                          type="email"
                          value={draft.contact_email}
                          onChange={(event) => update('contact_email', event.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ) : null}
                  <ErrorText message={errors.contact} />
                  <p className="flex items-start gap-1.5 rounded-md border border-line bg-[#FBFCFE] p-2.5 text-2xs text-ink-muted">
                    <Info size={12} className="mt-0.5 shrink-0 text-accent" />
                    Contact details are optional and are used only to contact you about this report. They are hidden
                    from public dashboards and from shared issue records.
                  </p>
                </section>

                <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-2xs text-ink-muted">
                  <p className="flex items-start gap-1.5">
                    <ShieldCheck size={13} className="mt-0.5 shrink-0 text-accent" />
                    Before you submit, confirm that the details are accurate and that you are not sharing another
                    person&apos;s private information. A report is saved as a separate record even when it is linked to
                    an existing issue.
                  </p>
                </div>

                {message ? (
                  <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                    {message}
                  </p>
                ) : null}

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button variant="secondary" size="md" onClick={resetForm} icon={<Trash2 size={14} />}>
                    Clear form
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleSubmit}
                    loading={submitting}
                    disabled={submitting}
                    icon={<Send size={14} />}
                  >
                    {submitting ? 'Saving report…' : 'Submit report'}
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader title="How your report is handled" />
              <CardBody className="space-y-3 text-xs text-ink-muted">
                <div className="flex gap-2">
                  <Search size={14} className="mt-0.5 shrink-0 text-accent" />
                  <p>We compare your report with existing issues in the same area, category and time window.</p>
                </div>
                <div className="flex gap-2">
                  <GitMerge size={14} className="mt-0.5 shrink-0 text-accent" />
                  <p>If a likely match exists, you choose whether to add your report to it or keep it separate.</p>
                </div>
                <div className="flex gap-2">
                  <ClipboardCheck size={14} className="mt-0.5 shrink-0 text-accent" />
                  <p>Every submission gets its own reference number and stays on record.</p>
                </div>
                <div className="flex gap-2">
                  <FileText size={14} className="mt-0.5 shrink-0 text-accent" />
                  <p>Unclear matches go to an analyst for manual review.</p>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Privacy notice" />
              <CardBody className="space-y-2 text-2xs text-ink-muted">
                <p>Contact details are optional and never shown publicly.</p>
                <p>Evidence files are not opened or executed by the portal.</p>
                <p>This demonstration keeps submissions in your browser only. No live municipal system is connected.</p>
                <p>
                  The similarity score is a deterministic text and location comparison. No AI model is connected.
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Reporting location precision" />
              <CardBody className="text-2xs text-ink-muted">
                <p>
                  Your report is matched at the most precise level you provide:{' '}
                  {locationPrecision({
                    state: draft.state,
                    district: draft.district,
                    city: draft.city,
                    assembly_constituency: draft.assembly_constituency,
                    ward: draft.ward,
                    locality: draft.locality,
                  }).replace('_', ' ')}
                  .
                </p>
                <p className="mt-2">A different locality in the same district is not treated as the same place.</p>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title={reviewing?.cluster.issue_title ?? 'Existing issue'}
        description={reviewing?.cluster.issue_id}
        width="max-w-2xl"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setReviewing(null)}>
              Back to my report
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setReviewing(null)
                decide('link')
              }}
            >
              Add my report to this issue <ChevronRight size={14} />
            </Button>
          </>
        }
      >
        {reviewing ? (
          <div className="space-y-3 text-xs">
            <p className="text-sm text-ink">{reviewing.cluster.issue_title}</p>
            <p className="text-ink-muted">{reviewing.cluster.category}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md border border-line p-2.5">
                <p className="text-2xs text-ink-faint">General location</p>
                <p className="mt-0.5 text-ink">{generalLocation(reviewing.cluster.location)}</p>
              </div>
              <div className="rounded-md border border-line p-2.5">
                <p className="text-2xs text-ink-faint">Current status</p>
                <p className="mt-0.5 text-ink">{reviewing.cluster.current_status.replace('_', ' ')}</p>
              </div>
              <div className="rounded-md border border-line p-2.5">
                <p className="text-2xs text-ink-faint">Linked reports</p>
                <p className="mt-0.5 text-ink">{formatNumber(reviewing.cluster.total_linked_reports)}</p>
              </div>
              <div className="rounded-md border border-line p-2.5">
                <p className="text-2xs text-ink-faint">Last updated</p>
                <p className="mt-0.5 text-ink">{formatDate(reviewing.cluster.latest_reported_at)}</p>
              </div>
            </div>
            <MatchBreakdown score={reviewing.score} breakdown={reviewing.breakdown} reasons={reviewing.reasons} />
          </div>
        ) : null}
      </Modal>

      {result ? (
        <SubmissionExperience
          result={result}
          category={result.matched?.cluster.category ?? draft.issue_category}
          location={generalLocation({
            state: draft.state,
            district: draft.district,
            city: draft.city,
            assembly_constituency: draft.assembly_constituency,
            ward: draft.ward,
            locality: draft.locality,
          })}
          duplicateCheckRan={duplicateCheckRan}
          onTrack={() => {
            setTrackInput(result.reference)
            setTrackPin(result.trackingToken)
            lookup(result.reference, result.trackingToken)
            setView('track')
            resetForm()
          }}
          onReturn={() => navigate('/')}
          onWatchJoke={() => setJokeOpen(true)}
        />
      ) : null}

      {result && jokeOpen ? (
        <SarcasticIntake
          reference={result.reference}
          category={draft.issue_category}
          description={draft.description}
          location={generalLocation({
            state: draft.state,
            district: draft.district,
            city: draft.city,
            assembly_constituency: draft.assembly_constituency,
            ward: draft.ward,
            locality: draft.locality,
          })}
          onClose={() => setJokeOpen(false)}
        />
      ) : null}
    </div>
  )
}

