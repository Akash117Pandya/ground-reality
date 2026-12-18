import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  GitMerge,
  Home,
  Loader2,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { formatDateTime } from '@/utils/format'
import type { SubmitResult } from '@/utils/reporting/store'
import { cn } from '@/utils/cn'

interface SubmissionExperienceProps {
  result: SubmitResult
  category: string
  location: string
  duplicateCheckRan: boolean
  onTrack: () => void
  onReturn: () => void
  onWatchJoke: () => void
}

type StageState = 'waiting' | 'active' | 'done' | 'unavailable'

interface Stage {
  title: string
  detail: string
  icon: typeof FileText
}

const DROP_MS = 1900
const STAGE_MS = 620
const SUCCESS_MS = 520

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Post-save intake experience. It renders only after the submission has been
 * written to the reporting store and verified by the caller. The "trash can"
 * is a visual intake container only; nothing is deleted.
 */
export function SubmissionExperience({
  result,
  category,
  location,
  duplicateCheckRan,
  onTrack,
  onReturn,
  onWatchJoke,
}: SubmissionExperienceProps) {
  const reduced = useMemo(prefersReducedMotion, [])
  const [dropped, setDropped] = useState(reduced)
  const [revealed, setRevealed] = useState(reduced ? 4 : 0)
  const [finished, setFinished] = useState(false)
  const [copied, setCopied] = useState<'reference' | 'pin' | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const timers: number[] = []
    if (reduced) {
      timers.push(window.setTimeout(() => setFinished(true), 700))
      return () => timers.forEach((id) => window.clearTimeout(id))
    }
    timers.push(window.setTimeout(() => setDropped(true), DROP_MS))
    for (let index = 1; index <= 4; index += 1) {
      timers.push(window.setTimeout(() => setRevealed(index), DROP_MS + index * STAGE_MS))
    }
    timers.push(
      window.setTimeout(() => setFinished(true), DROP_MS + 4 * STAGE_MS + SUCCESS_MS),
    )
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [reduced])

  const stages: Stage[] = [
    {
      title: 'Report Received',
      detail: `Submission ${result.reference} was saved in the reporting dataset.`,
      icon: ClipboardCheck,
    },
    {
      title: 'Processing Report',
      detail: 'Category, location, evidence details and category reference were processed.',
      icon: FileText,
    },
    {
      title: 'Checking for Similar Issues',
      detail: duplicateCheckRan
        ? result.matched
          ? 'Similar-issue check completed. Your report is linked to an existing issue and stays on record.'
          : 'Similar-issue check completed. No linked issue was needed.'
        : 'The similar-issue check is not available in this session. An analyst will review the report.',
      icon: Search,
    },
    {
      title: 'Report Successfully Registered',
      detail: 'The report is stored permanently and is available to the tracking, review and analysis modules.',
      icon: ShieldCheck,
    },
  ]

  const stageState = (index: number): StageState => {
    if (index + 1 > revealed) return index + 1 === revealed + 1 ? 'active' : 'waiting'
    if (index === 2 && !duplicateCheckRan) return 'unavailable'
    return 'done'
  }

  const progress = finished ? 100 : Math.min(100, revealed * 25)

  const copy = async (value: string, key: 'reference' | 'pin') => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      window.setTimeout(() => setCopied(null), 1800)
    } catch {
      setCopied(null)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-navy/95 px-4 py-6 backdrop-blur-sm sm:items-center sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-busy={!finished}
      aria-labelledby="submission-experience-title"
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-white shadow-[0_40px_80px_-24px_rgba(0,0,0,0.55)] outline-none animate-pop-in motion-reduce:animate-none"
      >
        <div className="relative overflow-hidden bg-navy px-5 pb-5 pt-6 text-white sm:px-7">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/25 blur-3xl"
            aria-hidden
          />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-[#9FB3CC]">
                Secure report intake
              </p>
              <h2 id="submission-experience-title" className="mt-1 text-lg font-semibold text-white">
                {finished ? 'Your voice has been received!' : 'Submitting your report'}
              </h2>
            </div>
            <Badge tone="accent">{finished ? 'Registered' : 'Saving complete'}</Badge>
          </div>

          {/* Intake scene: floating document, 3D container, particles. */}
          <div className="relative mx-auto mt-4 h-[176px] w-full max-w-[280px] sm:h-[196px]">
            <div
              className="pointer-events-none absolute inset-x-0 top-2 mx-auto h-24 w-48 rounded-full bg-accent/20 blur-2xl"
              aria-hidden
            />
            {[0, 1, 2, 3, 4, 5].map((dot) => (
              <span
                key={dot}
                aria-hidden
                className={cn(
                  'absolute h-1.5 w-1.5 rounded-full bg-accent-soft/80 opacity-0',
                  dropped && !reduced && 'animate-[cp-particle_900ms_ease-out_forwards]',
                )}
                style={{
                  left: `${18 + dot * 12}%`,
                  top: `${58 + (dot % 3) * 9}%`,
                  animationDelay: `${dot * 90}ms`,
                }}
              />
            ))}

            <div className="absolute inset-x-0 top-0 flex justify-center [perspective:620px]">
              <div
                className={cn(
                  'w-[124px] rounded-lg border border-white/20 bg-white px-3 py-2.5 shadow-[0_18px_32px_-12px_rgba(0,0,0,0.6)]',
                  !reduced && !dropped && 'animate-[cp-doc-travel_1.9s_cubic-bezier(0.45,0,0.55,1)_forwards]',
                  reduced && 'opacity-0',
                )}
                aria-hidden
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-accent-soft text-accent">
                    <FileText size={11} />
                  </span>
                  <span className="text-[7px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                    Report
                  </span>
                </div>
                <p className="mt-1.5 truncate text-[9px] font-semibold text-ink">{category || 'Citizen report'}</p>
                <p className="mt-0.5 line-clamp-2 text-[7px] leading-3 text-ink-muted">{location}</p>
                <div className="mt-2 space-y-1">
                  <span className="block h-1 w-full rounded bg-[#E7EDF4]" />
                  <span className="block h-1 w-4/5 rounded bg-[#E7EDF4]" />
                  <span className="block h-1 w-2/3 rounded bg-[#E7EDF4]" />
                </div>
              </div>
            </div>

            {/* 3D intake container */}
            <div
              className={cn(
                'absolute bottom-0 left-1/2 w-[150px] -translate-x-1/2 [transform-style:preserve-3d]',
                dropped && !reduced && 'animate-[cp-can-bounce_700ms_cubic-bezier(0.34,1.56,0.64,1)]',
              )}
            >
              <div className="relative mx-auto h-3 w-[136px] rounded-[50%] bg-[#0B1626] shadow-inner" aria-hidden>
                <span className="absolute inset-x-3 top-1 h-1 rounded-[50%] bg-black/30" />
              </div>
              <div
                className="relative mx-auto -mt-1.5 h-[74px] w-[128px] overflow-hidden rounded-b-[18px] rounded-t-[8px] border border-white/10 bg-[linear-gradient(90deg,#1A2C45_0%,#2A4566_24%,#35577D_52%,#223A58_82%,#16263D_100%)] shadow-[inset_0_10px_18px_rgba(0,0,0,0.35),0_20px_28px_-12px_rgba(0,0,0,0.7)]"
                aria-hidden
              >
                <div className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-black/35 to-transparent" />
                {[0, 1, 2].map((row) => (
                  <span
                    key={row}
                    className="absolute inset-x-4 h-[3px] rounded-full bg-white/5"
                    style={{ top: `${22 + row * 14}px` }}
                  />
                ))}
                <span className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-white/5" />
              </div>
              <div className="relative mx-auto -mt-1 h-2.5 w-[142px] rounded-[50%] bg-[#3B5F86] shadow-[0_8px_14px_rgba(0,0,0,0.45)]" aria-hidden />
              {dropped && !reduced ? (
                <span
                  aria-hidden
                  className="absolute left-1/2 top-1 h-24 w-24 -translate-x-1/2 rounded-full border border-accent/70 animate-[cp-ripple_700ms_ease-out_forwards]"
                />
              ) : null}
              <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B9CBE0]">
                Trash can
              </p>
            </div>
          </div>


        </div>

        <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-6">
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF1F6]" aria-hidden>
            <span
              className="block h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <ol className="space-y-2.5" aria-live="polite">
            {stages.map((stage, index) => {
              const state = stageState(index)
              const Icon = stage.icon
              return (
                <li
                  key={stage.title}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-all duration-300',
                    state === 'done' && 'border-accent/25 bg-accent-soft/40',
                    state === 'active' && 'border-line bg-white shadow-card',
                    state === 'unavailable' && 'border-warning/30 bg-warning-soft/50',
                    state === 'waiting' && 'border-line/70 bg-white opacity-55',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px]',
                      state === 'done' && 'border-accent bg-accent text-white',
                      state === 'active' && 'border-accent/40 bg-white text-accent',
                      state === 'unavailable' && 'border-warning/50 bg-white text-warning',
                      state === 'waiting' && 'border-line bg-[#F8FAFC] text-ink-faint',
                    )}
                  >
                    {state === 'done' ? (
                      <Check size={12} />
                    ) : state === 'active' ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Icon size={11} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className={cn('text-xs font-semibold', state === 'waiting' ? 'text-ink-muted' : 'text-ink')}>
                      {stage.title}
                    </p>
                    <p className="mt-0.5 text-2xs leading-4 text-ink-muted">
                      {state === 'waiting'
                        ? 'Waiting for the previous step.'
                        : state === 'active' && index === 0 && !dropped
                          ? 'Receiving your document.'
                          : stage.detail}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>

          {finished ? (
            <div className="mt-4 space-y-3 animate-fade-up">
              <dl className="grid grid-cols-1 gap-2 text-left text-xs sm:grid-cols-2">
                <div className="rounded-md border border-line bg-[#FBFCFE] p-3 sm:col-span-2">
                  <dt className="text-2xs uppercase tracking-wide text-ink-faint">Reference number</dt>
                  <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold tracking-wide text-ink">{result.reference}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Copy size={12} />}
                      onClick={() => copy(result.reference, 'reference')}
                    >
                      {copied === 'reference' ? 'Copied' : 'Copy'}
                    </Button>
                  </dd>
                </div>
                <div className="rounded-md border border-line p-3">
                  <dt className="text-2xs uppercase tracking-wide text-ink-faint">Issue category</dt>
                  <dd className="mt-1 text-ink">{category || 'Not recorded'}</dd>
                </div>
                <div className="rounded-md border border-line p-3">
                  <dt className="text-2xs uppercase tracking-wide text-ink-faint">Submission date</dt>
                  <dd className="mt-1 text-ink">{formatDateTime(result.submittedAt)}</dd>
                </div>
                <div className="rounded-md border border-line p-3 sm:col-span-2">
                  <dt className="text-2xs uppercase tracking-wide text-ink-faint">Report location</dt>
                  <dd className="mt-1 text-ink">{location || 'Not recorded'}</dd>
                </div>
                <div className="rounded-md border border-line p-3 sm:col-span-2">
                  <dt className="text-2xs uppercase tracking-wide text-ink-faint">Private tracking PIN</dt>
                  <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold tracking-[0.3em] text-ink">
                      {result.trackingToken}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Copy size={12} />}
                      onClick={() => copy(result.trackingToken, 'pin')}
                    >
                      {copied === 'pin' ? 'Copied' : 'Copy'}
                    </Button>
                  </dd>
                </div>
              </dl>
              <p className="flex items-start gap-1.5 text-2xs text-ink-muted">
                <GitMerge size={12} className="mt-0.5 shrink-0 text-accent" />
                {result.matched
                  ? 'Your report is linked to an existing issue and is also kept as its own record.'
                  : 'Your report is stored as its own record for review.'}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="primary" size="md" className="justify-center sm:flex-1" icon={<ArrowRight size={14} />} onClick={onTrack}>
                  Track My Report
                </Button>
                <Button variant="secondary" size="md" className="justify-center sm:flex-1" icon={<Home size={14} />} onClick={onReturn}>
                  Return to Citizen Portal
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="mx-auto justify-center text-ink-muted"
                icon={<Trash2 size={12} />}
                onClick={onWatchJoke}
              >
                Want the joke version? Watch the satire animation (nothing is deleted)
              </Button>

            </div>
          ) : (
            <p className="mt-4 flex items-center justify-center gap-1.5 text-2xs text-ink-faint">
              <CheckCircle2 size={12} className="text-accent" />
              Keep this window open while the report is registered.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
