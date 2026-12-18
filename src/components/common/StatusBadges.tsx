import type { ReactNode } from 'react'
import { severityStyles } from '@/constants/design'
import { SENTIMENT_LABEL } from '@/constants/navigation'
import type { IssueStatus, Sentiment, Severity, VerificationStatus } from '@/types'
import { Badge } from './Badge'

export function SeverityBadge({ severity }: { severity: Severity }) {
  const style = severityStyles[severity]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-2xs font-medium ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden />
      {style.label}
    </span>
  )
}

const statusTone: Record<IssueStatus, 'info' | 'accent' | 'success' | 'neutral'> = {
  open: 'info',
  in_progress: 'accent',
  resolved: 'success',
  monitoring: 'neutral',
}

const statusLabel: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  monitoring: 'Monitoring',
}

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  return <Badge tone={statusTone[status]}>{statusLabel[status]}</Badge>
}

const sentimentTone: Record<Sentiment, 'success' | 'neutral' | 'danger'> = {
  positive: 'success',
  neutral: 'neutral',
  negative: 'danger',
}

export function SentimentBadge({ sentiment }: { sentiment: Sentiment }) {
  return <Badge tone={sentimentTone[sentiment]}>{SENTIMENT_LABEL[sentiment]}</Badge>
}

const verificationTone: Record<VerificationStatus, 'success' | 'info' | 'neutral' | 'danger'> = {
  verified: 'success',
  community_verified: 'info',
  unverified: 'neutral',
  rejected: 'danger',
}

const verificationLabel: Record<VerificationStatus, string> = {
  verified: 'Verified',
  community_verified: 'Community verified',
  unverified: 'Unverified',
  rejected: 'Rejected',
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return <Badge tone={verificationTone[status]}>{verificationLabel[status]}</Badge>
}

export function SimulatedBadge({ children = 'Simulated data' }: { children?: ReactNode }) {
  return (
    <Badge tone="outline" className="border-dashed text-ink-muted">
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
        <circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeDasharray="1.5 1.5" />
      </svg>
      {children}
    </Badge>
  )
}
