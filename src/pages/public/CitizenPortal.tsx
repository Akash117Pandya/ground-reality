import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Lock,
  Megaphone,
  Radar,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { formatDate, formatNumber } from '@/utils/format'
import { useReportingState } from '@/utils/reporting/store'
import { CLUSTER_STATUS_LABEL, publicIssues } from '@/utils/reporting/publicData'
import { IndiaIssuesMap } from '@/components/public/IndiaIssuesMap'

const ACTIONS = [
  {
    title: 'Report a Problem',
    description: 'Send a civic problem with its location, photos and details.',
    to: '/report-problem',
    icon: Megaphone,
    primary: true,
  },
  {
    title: 'View Existing Problems',
    description: 'Browse issues already reported in your area.',
    to: '/existing-problems',
    icon: FileSearch,
  },
  {
    title: 'Track My Report',
    description: 'Check the status of a report with its reference number.',
    to: '/track-report',
    icon: Search,
  },
  {
    title: 'Are You an Admin?',
    description: 'Sign in to the intelligence dashboard.',
    to: '/admin/login',
    icon: Lock,
  },
]

function statTone(status: string): 'success' | 'info' | 'warning' | 'neutral' {
  if (status === 'resolved' || status === 'closed') return 'success'
  if (status === 'in_progress') return 'info'
  if (status === 'monitoring') return 'warning'
  return 'neutral'
}

export default function CitizenPortal() {
  const state = useReportingState()
  const issues = publicIssues(state).slice(0, 3)
  const stateCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const issue of publicIssues(state)) {
      counts.set(issue.state, (counts.get(issue.state) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
  }, [state])

  return (
    <div className="space-y-8">
      <section className="geo-topo overflow-hidden rounded-card border border-navy-line bg-navy text-white shadow-card">
        <div className="grid gap-6 p-6 sm:p-9 lg:grid-cols-[1.6fr_1fr] lg:items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-2xs font-medium uppercase tracking-[0.08em] text-[#C8D3E2]">
              <Radar size={12} color="#0F766E" /> See what's happening in your neighbourhood.
            </span>
            <h1 className="text-[28px] font-semibold leading-9 tracking-[-0.01em] text-white sm:text-[36px] sm:leading-[44px]">
              Your Voice. Your City. Your Future.
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-[#C8D3E2]">
              Discover public issues in your area, explore concerns reported by communities, and track the progress of problems that matter to you.
            </p>
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <Link
                to="/report-problem"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark"
              >
                <Megaphone size={16} /> Report a Problem
              </Link>
              <Link
                to="/existing-problems"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/25 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Explore Public Issues <ArrowRight size={15} />
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.08em] text-[#C8D3E2]">
              <ShieldCheck size={13} className="text-accent" /> HOW PUBLIC REPORTING WORKS
            </p>
            <p className="mt-2 text-sm leading-6 text-white/90">
              Reports are checked against existing issues in the same area to identify related concerns.
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#C8D3E2]">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-accent" /> Every submission receives a unique
                reference number.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-accent" /> Contact details are optional and
                never displayed publicly.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-accent" /> Reports can be tracked using their
                reference number.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="quick-actions">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 id="quick-actions" className="text-base font-semibold text-ink">
              Start here
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">Four ways to use the citizen portal.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.to}
                to={action.to}
                className={`group rounded-card border bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised ${
                  action.primary ? 'border-accent/40 ring-1 ring-accent/10' : 'border-line hover:border-[#D5DEEA]'
                }`}
              >
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                    action.primary ? 'bg-accent text-white' : 'bg-[#F1F5F9] text-accent'
                  }`}
                >
                  <Icon size={17} />
                </span>
                <p className="mt-3 text-sm font-semibold text-ink">{action.title}</p>
                <p className="mt-1 text-xs leading-5 text-ink-muted">{action.description}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-2xs font-medium text-accent group-hover:underline">
                  Open <ArrowRight size={12} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="geo-highlights" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="geo-highlights" className="text-base font-semibold text-ink">
              Explore by location
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">States with the most reported public issues.</p>
          </div>
          <Link to="/existing-problems" className="text-xs font-medium text-accent hover:underline">
            View all issues <ArrowRight size={13} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {stateCounts.map(([name, count]) => (
            <Link
              key={name}
              to="/existing-problems"
              className="flex items-center justify-between rounded-card border border-line bg-white px-3 py-2.5 shadow-card transition-colors hover:border-accent/40 hover:bg-accent-soft/30"
            >
              <span className="truncate text-sm font-medium text-ink">{name}</span>
              <Badge tone="outline">{count}</Badge>
            </Link>
          ))}
        </div>
      </section>

      <IndiaIssuesMap />

      <section aria-labelledby="recent-issues">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="recent-issues" className="text-base font-semibold text-ink">
              Recently reported problems
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">Public issues from the shared reporting dataset.</p>
          </div>
          <Link to="/existing-problems" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
            View all problems <ArrowRight size={13} />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {issues.map((issue) => (
            <Link
              key={issue.issue_id}
              to={`/existing-problems/${issue.issue_id}`}
              className="flex flex-col rounded-card border border-line bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-[#D5DEEA] hover:shadow-raised"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge tone="outline">{issue.category}</Badge>
                <Badge tone={statTone(issue.status)}>{CLUSTER_STATUS_LABEL[issue.status]}</Badge>
              </div>
              <p className="mt-2 line-clamp-2 text-sm font-semibold text-ink">{issue.issue_title}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-muted">{issue.description_summary}</p>
              <p className="mt-2 text-2xs text-ink-faint">{issue.general_location}</p>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2 text-2xs text-ink-muted">
                <span>{formatNumber(issue.total_linked_reports)} linked reports</span>
                <span>{formatDate(issue.latest_reported_at)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-card border border-line bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">How reporting works</h2>
            <p className="mt-1 text-xs text-ink-muted">Three simple steps from a local problem to a tracked report.</p>
          </div>
          <Link to="/report-problem" className="text-xs font-medium text-accent hover:underline">
            Start a report
          </Link>
        </div>
        <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            ['Describe the problem', 'Choose a category, explain what is happening and add a photo if you have one.'],
            ['Confirm the location', 'Select your state, district and the city, ward or locality.'],
            ['Track the outcome', 'Keep your reference number and check the public status at any time.'],
          ].map(([title, body], index) => (
            <li key={title} className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-navy text-2xs font-semibold text-white">
                {index + 1}
              </span>
              <p className="mt-2 text-sm font-semibold text-ink">{title}</p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
