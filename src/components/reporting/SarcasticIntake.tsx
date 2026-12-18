import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { cn } from '@/utils/cn'

interface SarcasticIntakeProps {
  reference: string
  category: string
  description: string
  location: string
  onClose: () => void
}

const CLOSING_LINES = [
  'Your complaint has been handled with the utmost care. 😉',
  "We hear you. We just don't listen.",
  'Your voice matters. Apparently, the dustbin agrees.',
  'Complaint received. Responsibility misplaced.',
  'Thank you for your patience. We have misplaced your complaint.',
]

const STEP_MS = [0, 1300, 1050, 950, 1200]

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function trimDescription(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= 96) return clean
  return `${clean.slice(0, 93)}…`
}

/**
 * Easter-egg animation. It runs only from an explicit button on the real
 * success screen, after the report has been saved. It never changes data.
 */
export function SarcasticIntake({
  reference,
  category,
  description,
  location,
  onClose,
}: SarcasticIntakeProps) {
  const reduced = useMemo(prefersReducedMotion, [])
  const [step, setStep] = useState(reduced ? 4 : 0)
  const [lineIndex, setLineIndex] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const [runId, setRunId] = useState(0)
  const audioRef = useRef<AudioContext | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const playSound = useCallback((kind: 'whoosh' | 'thud' | 'pop') => {
    if (!soundOn) return
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      const ctx = audioRef.current ?? new Ctx()
      audioRef.current = ctx
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      const now = ctx.currentTime
      oscillator.connect(gain)
      gain.connect(ctx.destination)
      if (kind === 'whoosh') {
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(320, now)
        oscillator.frequency.exponentialRampToValueAtTime(80, now + 0.45)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.06)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)
        oscillator.start(now)
        oscillator.stop(now + 0.55)
      } else if (kind === 'thud') {
        oscillator.type = 'triangle'
        oscillator.frequency.setValueAtTime(140, now)
        oscillator.frequency.exponentialRampToValueAtTime(48, now + 0.22)
        gain.gain.setValueAtTime(0.09, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32)
        oscillator.start(now)
        oscillator.stop(now + 0.34)
      } else {
        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(660, now)
        oscillator.frequency.exponentialRampToValueAtTime(990, now + 0.12)
        gain.gain.setValueAtTime(0.03, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
        oscillator.start(now)
        oscillator.stop(now + 0.18)
      }
    } catch {
      // Audio is optional and must never break the animation.
    }
  }, [soundOn])

  useEffect(() => {
    return () => {
      audioRef.current?.close().catch(() => undefined)
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (reduced) {
      setStep(4)
      return
    }
    const timers: number[] = []
    let elapsed = 0
    for (let index = 1; index <= 4; index += 1) {
      elapsed += STEP_MS[index]
      timers.push(window.setTimeout(() => setStep(index), elapsed))
    }
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [runId, reduced])

  useEffect(() => {
    if (!soundOn || reduced) return
    if (step === 2) playSound('whoosh')
    if (step === 3) playSound('thud')
    if (step === 4) playSound('pop')
  }, [step, soundOn, reduced, playSound])

  useEffect(() => {
    if (step === 4) closeRef.current?.focus({ preventScroll: true })
  }, [step])

  const replay = () => {
    setLineIndex((index) => (index + 1) % CLOSING_LINES.length)
    setStep(reduced ? 4 : 0)
    setRunId((id) => id + 1)
  }

  const paperFlying = step === 2
  const done = step === 4

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-[#0B1524]/92 px-4 py-6 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="joke-title"
      aria-describedby="joke-satire-note"
    >
      <div className="relative my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#16283F] to-[#0E1A2B] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.7)]">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8FA6C0]">Satire mode</p>
            <h2 id="joke-title" className="mt-0.5 text-sm font-semibold text-white">
              Complaint intake, reimagined
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setSoundOn((value) => !value)
                if (!soundOn) playSound('pop')
              }}
              aria-pressed={soundOn}
              className="rounded-md p-2 text-[#A9BED6] transition-colors hover:bg-white/10 hover:text-white"
              title={soundOn ? 'Turn sound off' : 'Turn sound on'}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span className="sr-only">{soundOn ? 'Sound on' : 'Sound off'}</span>
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="rounded-md p-2 text-[#A9BED6] transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close the joke animation"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="px-5 pb-5 pt-4 sm:px-6">
          {!done ? (
            <p className="text-center text-xs text-[#C8D6E6]" aria-live="polite">
              Thank you! We truly value your feedback.
            </p>
          ) : null}

          <div className="relative mx-auto mt-3 h-[232px] w-full max-w-[360px] select-none sm:h-[248px]">
            <div className="pointer-events-none absolute left-1/2 top-4 h-40 w-40 -translate-x-1/2 rounded-full bg-accent/15 blur-2xl" aria-hidden />

            {/* Paper document */}
            <div
              className={cn(
                'absolute left-2 top-2 w-[150px] origin-bottom-left rotate-[-4deg] rounded-md border border-white/60 bg-[#FFFDF7] px-3 py-2.5 shadow-[0_14px_26px_-10px_rgba(0,0,0,0.6)]',
                step === 0 && !reduced && 'animate-[cp-joke-paper-in_800ms_cubic-bezier(0.22,1.2,0.36,1)_both]',
                step === 1 && !reduced && 'animate-[cp-joke-paper-wiggle_675ms_ease-in-out]',
                paperFlying && !reduced && 'animate-[cp-joke-fly_950ms_cubic-bezier(0.5,-0.2,0.7,1)_forwards]',
                (step >= 3 || (reduced && done)) && 'opacity-0',
              )}
              aria-hidden
            >
              <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-danger">Complaint</p>
              <p className="mt-1 truncate text-[9px] font-semibold text-ink">{category || 'Civic issue'}</p>
              <p className="truncate text-[7px] text-ink-faint">{location}</p>
              <p className="mt-1 line-clamp-3 text-[7.5px] leading-[11px] text-ink-muted">{trimDescription(description)}</p>
              <div className="mt-1.5 space-y-1">
                <span className="block h-1 w-full rounded bg-[#E7EDF4]" />
                <span className="block h-1 w-3/4 rounded bg-[#E7EDF4]" />
              </div>
              <p className="mt-1.5 truncate text-[7px] font-mono text-ink-faint">{reference}</p>
            </div>

            {/* Cartoon hand */}
            {!reduced && step >= 1 && step <= 2 ? (
              <div
                className={cn(
                  'pointer-events-none absolute left-[118px] top-[54px] z-10',
                  step === 1 && 'animate-[cp-joke-hand-in_950ms_cubic-bezier(0.22,1.2,0.36,1)_both]',
                  step === 2 && 'animate-[cp-joke-hand-out_950ms_ease-in_forwards]',
                )}
                aria-hidden
              >
                <svg width="74" height="64" viewBox="0 0 74 64" fill="none">
                  <g stroke="#0B1524" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
                    <rect x="30" y="6" width="13" height="30" rx="6.5" fill="#FFF4E6" transform="rotate(12 36 21)" />
                    <rect x="42" y="12" width="12" height="28" rx="6" fill="#FFF4E6" transform="rotate(16 48 26)" />
                    <rect x="52" y="22" width="11" height="24" rx="5.5" fill="#FFF4E6" transform="rotate(20 57 34)" />
                    <rect x="18" y="24" width="30" height="26" rx="12" fill="#FFF4E6" />
                    <path d="M20 42c-8 2-14 8-16 14" />
                  </g>
                </svg>
              </div>
            ) : null}

            {/* Cartoon 3D dustbin */}
            <div
              className={cn(
                'absolute bottom-0 right-1 w-[156px]',
                step === 3 && !reduced &&                 'animate-[cp-joke-bin-bounce_800ms_cubic-bezier(0.34,1.56,0.64,1)]',
              )}
            >
              <div className="relative h-[19px]">
                <div
                  className={cn(
                    'absolute left-1/2 top-0 h-[18px] w-[150px] -translate-x-1/2 origin-bottom rounded-[9px] border-2 border-[#0B1524] bg-[linear-gradient(180deg,#5EEAD4_0%,#2DD4BF_55%,#14B8A6_100%)] shadow-[0_4px_0_#0B1524] transition-transform',
                    step === 2 && !reduced && 'animate-[cp-joke-lid-open_600ms_cubic-bezier(0.34,1.56,0.64,1)_forwards]',
                    step === 3 && !reduced && 'animate-[cp-joke-lid-clap_875ms_cubic-bezier(0.34,1.56,0.64,1)_forwards]',
                  )}
                  style={{ transformOrigin: '12% 90%' }}
                  aria-hidden
                >
                  <span className="absolute left-1/2 top-1 h-1.5 w-9 -translate-x-1/2 rounded-full bg-white/50" />
                </div>
              </div>

              <div
                className="relative mx-auto -mt-1 h-[110px] w-[132px] overflow-hidden rounded-b-[16px] rounded-t-[6px] border-2 border-[#0B1524] bg-[linear-gradient(100deg,#0F766E_0%,#14B8A6_28%,#5EEAD4_52%,#14B8A6_76%,#115E59_100%)] shadow-[inset_-10px_0_16px_rgba(0,0,0,0.18),inset_10px_0_16px_rgba(255,255,255,0.18),0_18px_24px_-12px_rgba(0,0,0,0.8)]"
                aria-hidden
              >
                <span className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-white/10" />
                {[0, 1, 2, 3].map((row) => (
                  <span
                    key={row}
                    className="absolute inset-x-4 h-[2px] rounded-full bg-black/10"
                    style={{ top: `${24 + row * 18}px` }}
                  />
                ))}
                <span className="absolute inset-x-0 bottom-3 mx-auto block w-fit rotate-[-3deg] rounded border-2 border-[#0B1524] bg-[#FEF3C7] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.18em] text-[#0B1524] shadow-[2px_2px_0_#0B1524]">
                  Trash
                </span>
              </div>
              <div className="mx-auto -mt-1 h-3 w-[138px] rounded-[50%] border-2 border-[#0B1524] bg-[#0F766E]" aria-hidden />
              {step === 3 && !reduced ? (
                <>
                  <span className="absolute right-2 top-6 h-16 w-16 rounded-full border-2 border-accent/70 animate-[cp-joke-ring_875ms_ease-out_forwards]" aria-hidden />
                  {[0, 1, 2, 3, 4].map((dot) => (
                    <span
                      key={dot}
                      aria-hidden
                      className="absolute bottom-12 left-1/2 h-1.5 w-1.5 rounded-full bg-[#FDE68A] animate-[cp-joke-spark_950ms_ease-out_forwards]"
                      style={{ marginLeft: `${-18 + dot * 9}px`, animationDelay: `${dot * 70}ms` }}
                    />
                  ))}
                </>
              ) : null}
            </div>

            {reduced ? (
              <p className="absolute left-1/2 top-16 w-full -translate-x-1/2 text-center text-[10px] text-[#8FA6C0]">
                Reduced motion is on, so the flight is skipped.
              </p>
            ) : null}
          </div>

          <p id="joke-satire-note" className="mt-1 text-center text-[10px] leading-4 text-[#8FA6C0]">
            Satire only. Your report is saved with reference {reference} and is not deleted.
          </p>

          {done ? (
            <div className="mt-3 space-y-3 animate-fade-up motion-reduce:animate-none">
              <p className="rounded-lg border border-accent/25 bg-white/5 px-4 py-3 text-center text-sm font-semibold leading-6 text-white">
                {CLOSING_LINES[lineIndex]}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="secondary" size="md" className="justify-center sm:flex-1" icon={<RotateCcw size={14} />} onClick={replay}>
                  Replay Animation
                </Button>
                <Button variant="primary" size="md" className="justify-center sm:flex-1" onClick={onClose}>
                  Back to my report
                </Button>
              </div>
              <p className="text-center text-[10px] text-[#8FA6C0]">
                Sound {soundOn ? 'on' : 'off'} · Use the speaker icon to change it.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-center text-[10px] text-[#8FA6C0]" aria-live="polite">
              {step === 0 ? 'Our team is reviewing your document with great ceremony.' : null}
              {step === 1 ? 'A representative is collecting your complaint.' : null}
              {step === 2 ? 'Your complaint is being escalated. Upward. Then down.' : null}
              {step === 3 ? 'Filed under: later.' : null}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
