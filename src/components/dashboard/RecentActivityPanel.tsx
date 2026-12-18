import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  ClipboardList,
  MessageSquareText,
  MessagesSquare,
  Newspaper,
  Radio,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { VerificationBadge, SimulatedBadge } from '@/components/common/StatusBadges'
import { EmptyState } from '@/components/common/EmptyState'
import { cn } from '@/utils/cn'
import { constituencies } from '@/data'
import { formatDateTime, formatNumber, formatRelativeTime } from '@/utils/format'
import { SOURCE_LABELS, type SourceFilter } from '@/utils/dashboardMetrics'
import type { ActivityRecord } from '@/types'

const sourceMeta = {
  complaint: { icon: ClipboardList, chip: 'bg-info-soft text-[#2F64A8]' },
  social: { icon: MessagesSquare, chip: 'bg-accent-soft text-accent-dark' },
  news: { icon: Newspaper, chip: 'bg-[#FEF3C7] text-[#A97220]' },
  citizen: { icon: MessageSquareText, chip: 'bg-[#DCFCE7] text-[#1B7D5C]' },
}

const sourceTabs: { value: SourceFilter; label: string }[] = [
  { value: 'all', label: 'All sources' },
  { value: 'complaint', label: 'Complaints' },
  { value: 'news', label: 'News' },
  { value: 'social', label: 'Social media' },
  { value: 'citizen', label: 'Citizen feedback' },
]

const constituencyName = (id: string) =>
  constituencies.find((item) => item.constituency_id === id)?.constituency_name ?? 'Unknown'

const moduleFor: Record<ActivityRecord['source_type'], { label: string; path: string }> = {
  complaint: { label: 'Open Complaint Analysis', path: '/complaint-analysis' },
  social: { label: 'Open Social Listening', path: '/social-listening' },
  news: { label: 'Open News Intelligence', path: '/news-intelligence' },
  citizen: { label: 'Open Issue Intelligence', path: '/issue-intelligence' },
}

export function RecentActivityPanel({
  records,
  counts,
  source,
  onSourceChange,
}: {
  records: ActivityRecord[]
  counts: Record<SourceFilter, number>
  source: SourceFilter
  onSourceChange: (source: SourceFilter) => void
}) {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<ActivityRecord | null>(null)

  return (
    <Card>
      <CardHeader
        title="Recent Activity"
        subtitle="Latest synthetic records across complaint, news, social and citizen sources"
        action={<SimulatedBadge />}
      />
      <div className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2 no-scrollbar">
        {sourceTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onSourceChange(tab.value)}
            aria-pressed={source === tab.value}
            className={cn(
              'shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
              source === tab.value
                ? 'bg-navy text-white'
                : 'text-ink-muted hover:bg-[#F1F5F9] hover:text-ink',
            )}
          >
            {tab.label}
            <span
              className={cn(
                'ml-1.5 text-[10px] tabular-nums',
                source === tab.value ? 'text-white/70' : 'text-ink-faint',
              )}
            >
              {formatNumber(counts[tab.value] ?? 0)}
            </span>
          </button>
        ))}
      </div>

      <CardBody className="p-3">
        {records.length === 0 ? (
          <EmptyState
            title="No activity for these filters"
            description="Change the source, category, constituency or date range to see records."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {records.map((record) => {
              const meta = sourceMeta[record.source_type]
              const Icon = meta.icon
              return (
                <li key={record.record_id}>
                  <button
                    type="button"
                    onClick={() => setSelected(record)}
                    className="flex h-full w-full items-start gap-2.5 rounded-md border border-line bg-white p-3 text-left transition-colors hover:border-[#CFD8E4] hover:bg-[#FBFCFE]"
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md',
                        meta.chip,
                      )}
                    >
                      <Icon size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                          {SOURCE_LABELS[record.source_type]}
                        </span>
                        <span className="text-[10px] text-ink-faint">
                          {formatRelativeTime(record.timestamp)}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-ink">
                        {record.description}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-ink-muted">
                        <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5">
                          {record.issue_category}
                        </span>
                        <span>
                          {record.ward} · {constituencyName(record.constituency_id)}
                        </span>
                        <VerificationBadge status={record.verification_status} />
                      </span>
                    </span>
                    <ArrowUpRight
                      size={13}
                      className="mt-1 shrink-0 text-ink-faint"
                      aria-hidden
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </CardBody>
      <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2 text-[10px] text-ink-faint">
        <span>Showing the latest {formatNumber(records.length)} records in scope</span>
        <span className="inline-flex items-center gap-1">
          <Radio size={10} /> Synthetic feed
        </span>
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? SOURCE_LABELS[selected.source_type] : 'Record detail'}
        description="Synthetic record detail for this prototype"
        footer={
          selected ? (
            <>
              <Button size="sm" variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const target = moduleFor[selected.source_type]
                  navigate(target.path)
                  setSelected(null)
                }}
                iconRight={<ArrowUpRight size={13} />}
              >
                {moduleFor[selected.source_type].label}
              </Button>
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <VerificationBadge status={selected.verification_status} />
              <span className="rounded-full border border-line bg-[#F8FAFC] px-2 py-0.5 text-2xs text-ink-muted">
                {selected.issue_category}
              </span>
              <span className="rounded-full border border-line bg-[#F8FAFC] px-2 py-0.5 text-2xs text-ink-muted">
                {selected.ward}
              </span>
            </div>
            <p className="text-sm leading-6 text-ink">{selected.description}</p>
            <dl className="grid grid-cols-1 gap-2 rounded-md border border-line bg-[#FBFCFE] p-3 text-xs sm:grid-cols-2">
              {[
                { label: 'Record id', value: selected.record_id },
                { label: 'Issue cluster', value: selected.issue_id },
                {
                  label: 'Constituency',
                  value: constituencyName(selected.constituency_id),
                },
                { label: 'Timestamp', value: formatDateTime(selected.timestamp) },
                {
                  label: 'Resolution',
                  value: selected.resolution_status.replace('_', ' '),
                },
                {
                  label: 'Verification',
                  value: selected.verification_status.replace('_', ' '),
                },
                { label: 'Source', value: SOURCE_LABELS[selected.source_type] },
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-3">
                  <dt className="text-ink-faint">{row.label}</dt>
                  <dd className="text-right font-medium capitalize text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="rounded-md border border-[#FDE68A] bg-[#FDF8EE] px-3 py-2 text-2xs leading-4 text-[#8A6420]">
              This record is synthetic. It does not describe a real complaint, person or local
              incident.
            </p>
          </div>
        ) : null}
      </Modal>
    </Card>
  )
}
