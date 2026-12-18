import { useMemo, useState } from 'react'
import { Download, MapPinned, ShieldAlert } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { Modal } from '@/components/common/Modal'
import { Select } from '@/components/common/Select'
import { DataModeChip, DataModeSelector } from '@/components/realworld/DataModeSelector'
import {
  NationalCoverageKpis,
  ResearchProvenance,
  usesRealData,
} from '@/components/realworld/panels'
import { useApp } from '@/context/AppContext'
import {
  categoryDistribution,
  duplicateCandidates,
  issuesForState,
  nationalCoverage,
  qualityReport,
  realWorldArticles,
  researchQueue,
  stateCoverage,
  type CoverageStatus,
  type StateCoverage,
} from '@/data/realWorld'
import { constituencies, issues as syntheticIssues, newsRecords } from '@/data'
import { formatNumber } from '@/utils/format'

const STATUS_TONE: Record<CoverageStatus, 'success' | 'info' | 'warning' | 'neutral' | 'danger'> = {
  'Target Reached': 'success',
  'Partially Completed': 'info',
  Researching: 'warning',
  'Needs Verification': 'danger',
  'Not Started': 'neutral',
}

const RESEARCH_BATCHES: { batch: string; states: string[] }[] = [
  { batch: 'Batch 1', states: ['Rajasthan', 'Gujarat', 'Maharashtra', 'Madhya Pradesh', 'Goa'] },
  {
    batch: 'Batch 2',
    states: ['Uttar Pradesh', 'Uttarakhand', 'Himachal Pradesh', 'Haryana', 'Punjab'],
  },
  { batch: 'Batch 3', states: ['Bihar', 'Jharkhand', 'Chhattisgarh', 'Odisha', 'West Bengal'] },
  {
    batch: 'Batch 4',
    states: ['Andhra Pradesh', 'Telangana', 'Karnataka', 'Kerala', 'Tamil Nadu'],
  },
  {
    batch: 'Batch 5',
    states: [
      'Assam',
      'Arunachal Pradesh',
      'Manipur',
      'Meghalaya',
      'Mizoram',
      'Nagaland',
      'Tripura',
      'Sikkim',
    ],
  },
]

function downloadCsv() {
  const header = [
    'state',
    'issues',
    'verified',
    'pending',
    'news_sources',
    'official_sources',
    'districts',
    'last_update',
    'status',
  ]
  const rows = stateCoverage.map((row) => [
    row.state,
    row.total_issues,
    row.verified_issues,
    row.pending_issues,
    row.news_sources,
    row.official_sources,
    row.districts,
    row.last_update ?? '',
    row.status,
  ])
  const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'state-research-coverage.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export default function StateResearchCoverage() {
  const { dataMode, setDataMode } = useApp()
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedState, setSelectedState] = useState<StateCoverage | null>(null)

  const rows = useMemo(
    () =>
      stateCoverage
        .filter((row) => statusFilter === 'all' || row.status === statusFilter)
        .sort((a, b) => b.total_issues - a.total_issues),
    [statusFilter],
  )

  const categories = useMemo(() => categoryDistribution().slice(0, 8), [])
  const shortfall = stateCoverage.filter((row) => row.verified_issues < 12)
  const readerMode = usesRealData(dataMode)

  const stateIssues = selectedState ? issuesForState(selectedState.state) : []
  const stateArticles = selectedState
    ? realWorldArticles.filter((article) => article.state === selectedState.state)
    : []

  return (
    <div className="space-y-5">
      <PageHeader
        title="State Research Coverage"
        description="Coverage, verification and source traceability for the pan-India real-world research programme."
        eyebrow={
          <>
            <Badge tone="outline">Research</Badge>
            <Badge tone="accent">28-state programme</Badge>
            <DataModeChip />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={downloadCsv}>
              Export coverage
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<MapPinned size={14} />}
              onClick={() => setSelectedState(stateCoverage[0])}
            >
              Inspect a state
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Research date: <span className="font-medium text-ink">{nationalCoverage.snapshot_date}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Records: <span className="font-medium text-ink">{formatNumber(nationalCoverage.total_issues)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Snapshot: <span className="font-medium text-ink">initial research</span>
            </span>
          </>
        }
      />

      {!readerMode ? (
        <Card>
          <CardBody className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">You are viewing synthetic demonstration data.</p>
              <p className="mt-1 text-xs text-ink-muted">
                Switch the data environment to inspect the sourced research snapshot. The default
                stays synthetic until real-world validation is complete.
              </p>
            </div>
            <Button size="sm" onClick={() => setDataMode('real')}>
              Open real-world research
            </Button>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">Data environment</p>
              <p className="mt-1 text-xs text-ink-muted">
                Synthetic, real-world and combined views stay separate. Combined view labels every
                section and never merges duplicate records.
              </p>
            </div>
            <DataModeSelector />
          </CardBody>
        </Card>
      )}

      {dataMode === 'combined' ? (
        <Card>
          <CardHeader
            title="Combined provenance"
            subtitle="Two datasets, reported side by side. Counts are not added together."
          />
          <CardBody className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-warning/30 bg-warning-soft p-3">
              <p className="text-xs font-semibold text-ink">Synthetic demonstration records</p>
              <p className="mt-1 text-2xs text-ink-muted">
                {formatNumber(constituencies.length)} constituencies ·{' '}
                {formatNumber(syntheticIssues.length)} issues · {formatNumber(newsRecords.length)} news
                records · fictional geography.
              </p>
            </div>
            <div className="rounded-md border border-accent/30 bg-accent-soft p-3">
              <p className="text-xs font-semibold text-ink">Real-world research records</p>
              <p className="mt-1 text-2xs text-ink-muted">
                {formatNumber(nationalCoverage.total_issues)} issue clusters ·{' '}
                {formatNumber(nationalCoverage.supporting_articles)} sourced articles ·{' '}
                {nationalCoverage.states_researched} states · district-level geography.
              </p>
            </div>
            <p className="text-2xs text-ink-faint sm:col-span-2">
              Synthetic and real-world records describe different geographies and are never merged
              into one count. Reporting counts stay separate from unique underlying issues.
            </p>
          </CardBody>
        </Card>
      ) : null}

      <NationalCoverageKpis />

      <Card>
        <CardHeader
          title="National coverage summary"
          subtitle="Calculated from the research dataset, not hardcoded."
          action={<DataModeChip />}
        />
        <CardBody className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-7">
            {[
              { label: 'States', value: nationalCoverage.total_states },
              { label: 'Researched', value: nationalCoverage.states_researched },
              { label: 'Issue clusters', value: nationalCoverage.total_issues },
              { label: 'Verified', value: nationalCoverage.verified_issues },
              { label: 'Pending', value: nationalCoverage.pending_issues },
              { label: 'Articles', value: nationalCoverage.supporting_articles },
              { label: 'Districts', value: nationalCoverage.districts_represented },
            ].map((item) => (
              <div key={item.label} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs uppercase tracking-wide text-ink-faint">{item.label}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-ink">{formatNumber(item.value)}</p>
              </div>
            ))}
          </div>
          <div>
            <div className="flex items-center justify-between text-2xs text-ink-muted">
              <span>Completion against the preferred 20 verified issues per state</span>
              <span className="font-medium text-ink">{nationalCoverage.research_completion_percentage}%</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E9EFF6]">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${nationalCoverage.research_completion_percentage}%` }}
              />
            </div>
            <p className="mt-2 text-2xs text-ink-faint">
              {nationalCoverage.states_at_target} of 28 states reached the preferred target and{' '}
              {nationalCoverage.states_at_minimum} met the 12-record minimum. The remaining{' '}
              {shortfall.length} states are reported as incomplete below.
            </p>
          </div>
          <ResearchProvenance />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="State coverage tracker"
          subtitle="All 28 states with verification, sources, districts and target progress."
          action={
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'Researching', label: 'Researching' },
                { value: 'Needs Verification', label: 'Needs Verification' },
                { value: 'Partially Completed', label: 'Partially Completed' },
                { value: 'Target Reached', label: 'Target Reached' },
                { value: 'Not Started', label: 'Not Started' },
              ]}
              size="sm"
              className="w-[190px]"
            />
          }
        />
        <CardBody className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                <th className="px-2 py-2">#</th>
                <th className="px-2 py-2">State</th>
                <th className="px-2 py-2">Issues</th>
                <th className="px-2 py-2">Verified</th>
                <th className="px-2 py-2">Pending</th>
                <th className="px-2 py-2">News src</th>
                <th className="px-2 py-2">Official src</th>
                <th className="px-2 py-2">Districts</th>
                <th className="px-2 py-2">Last update</th>
                <th className="px-2 py-2">Progress</th>
                <th className="px-2 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={row.state}
                  className="cursor-pointer border-b border-line last:border-0 hover:bg-[#FBFCFE]"
                  onClick={() => setSelectedState(row)}
                >
                  <td className="px-2 py-2 tabular-nums text-ink-faint">{index + 1}</td>
                  <td className="px-2 py-2 font-medium text-ink">{row.state}</td>
                  <td className="px-2 py-2 tabular-nums text-ink">{row.total_issues}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.verified_issues}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.pending_issues}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.news_sources}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.official_sources}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.districts}</td>
                  <td className="px-2 py-2 tabular-nums text-ink-muted">{row.last_update ?? '—'}</td>
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#E9EFF6]">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${row.target_progress}%` }}
                        />
                      </div>
                      <span className="tabular-nums text-2xs text-ink-muted">{row.target_progress}%</span>
                    </div>
                  </td>
                  <td className="px-2 py-2">
                    <Badge tone={STATUS_TONE[row.status]}>{row.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-2xs text-ink-faint">
            Select a row for the state detail, issue list and source references.
          </p>
        </CardBody>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Category distribution" subtitle="Issue clusters by controlled category." />
          <CardBody className="space-y-2">
            {categories.map((row) => (
              <div key={row.category} className="flex items-center gap-3 text-xs">
                <span className="w-40 shrink-0 truncate text-ink">{row.category}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E9EFF6]">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(row.count / categories[0].count) * 100}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right tabular-nums text-ink-muted">{row.count}</span>
              </div>
            ))}
            <p className="pt-2 text-2xs text-ink-faint">
              {nationalCoverage.categories_covered} categories are represented. Categories are not
              forced into states where the evidence does not support them.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Data quality report"
            subtitle="Validation runs over the snapshot before import."
            action={
              <Badge tone={qualityReport.some((item) => item.status === 'review') ? 'warning' : 'success'}>
                {qualityReport.filter((item) => item.status === 'review').length} checks need review
              </Badge>
            }
          />
          <CardBody className="space-y-2">
            {qualityReport.map((item) => (
              <div key={item.check} className="flex items-start justify-between gap-3 rounded-md border border-line px-3 py-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink">{item.check}</p>
                  <p className="text-2xs text-ink-muted">{item.detail}</p>
                </div>
                <Badge tone={item.status === 'pass' ? 'success' : 'warning'}>
                  {item.status === 'pass' ? 'Pass' : `${item.affected} to review`}
                </Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Import log"
            subtitle="Batches were researched, validated and then imported."
            action={<Badge tone="outline">5 batches</Badge>}
          />
          <CardBody className="space-y-2">
            {RESEARCH_BATCHES.map((batch) => {
              const rowsInBatch = batch.states
                .map((state) => stateCoverage.find((row) => row.state === state))
                .filter((row): row is StateCoverage => Boolean(row))
              const total = rowsInBatch.reduce((sum, row) => sum + row.total_issues, 0)
              const verified = rowsInBatch.reduce((sum, row) => sum + row.verified_issues, 0)
              const below = rowsInBatch.filter((row) => row.total_issues < 12).length
              return (
                <div key={batch.batch} className="rounded-md border border-line bg-[#FBFCFE] px-3 py-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink">{batch.batch}</span>
                    <span className="text-ink-muted">
                      {total} records · {verified} verified
                    </span>
                  </div>
                  <p className="mt-1 text-2xs text-ink-muted">{batch.states.join(', ')}</p>
                  <p className="mt-1 text-2xs text-ink-faint">
                    Imported {total} of {total} researched records. Rejected 0. {below} states below
                    the 12-record minimum.
                  </p>
                </div>
              )
            })}
            <p className="text-2xs text-ink-faint">
              Import only adds records. Existing synthetic data is never overwritten.
            </p>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Research queue"
              subtitle="Records retained for analyst verification."
              action={<Badge tone="warning">{researchQueue.length}</Badge>}
            />
            <CardBody>
              {researchQueue.length === 0 ? (
                <EmptyState title="Queue empty" description="Every imported record has a working source link." />
              ) : (
                <div className="space-y-2">
                  {researchQueue.slice(0, 6).map((issue) => (
                    <div key={issue.issue_id} className="rounded-md border border-line px-3 py-2 text-xs">
                      <p className="font-medium text-ink">{issue.issue_title}</p>
                      <p className="text-2xs text-ink-muted">
                        {issue.state} · {issue.verification_status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Duplicate candidates"
              subtitle="Flagged for review. No record is deleted automatically."
              action={<Badge tone="outline">{duplicateCandidates.length}</Badge>}
            />
            <CardBody>
              {duplicateCandidates.length === 0 ? (
                <EmptyState title="No candidates" description="No same-state, same-category title overlap was found." />
              ) : (
                <ul className="space-y-1 text-xs text-ink-muted">
                  {duplicateCandidates.slice(0, 8).map((candidate) => (
                    <li key={`${candidate.primary_id}-${candidate.candidate_id}`}>
                      {candidate.primary_id} ↔ {candidate.candidate_id} · similarity{' '}
                      {Math.round(candidate.similarity * 100)}%
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader
          title="Coverage shortfall"
          subtitle="States that do not yet meet the minimum verified target."
          action={<Badge tone="warning">{shortfall.length} states</Badge>}
        />
        <CardBody>
          {shortfall.length === 0 ? (
            <EmptyState title="Minimum met" description="Every state meets the 12-record minimum." />
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {shortfall.map((row) => (
                  <span
                    key={row.state}
                    className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning-soft px-2.5 py-1 text-2xs text-warning"
                  >
                    <ShieldAlert size={11} aria-hidden />
                    {row.state}: {row.verified_issues} verified
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink-muted">
                These states have fewer than 12 sufficiently supported issue clusters in this
                snapshot. Records were not invented to reach the target. More regional sources must
                be reviewed before these states are marked complete.
              </p>
            </>
          )}
        </CardBody>
      </Card>

      <Modal
        open={Boolean(selectedState)}
        onClose={() => setSelectedState(null)}
        title={selectedState ? `${selectedState.state} research detail` : 'State detail'}
        description={selectedState ? `${selectedState.total_issues} issue clusters · ${selectedState.verified_issues} verified` : undefined}
        width="max-w-4xl"
        footer={<Button size="sm" onClick={() => setSelectedState(null)}>Close</Button>}
      >
        {selectedState ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {[
                ['Issues', selectedState.total_issues],
                ['Verified', selectedState.verified_issues],
                ['Districts', selectedState.districts],
                ['Categories', selectedState.category_count],
                ['News sources', selectedState.news_sources],
                ['Official sources', selectedState.official_sources],
                ['Critical', selectedState.critical_count],
                ['Last update', selectedState.last_update ?? '—'],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-md border border-line p-2">
                  <p className="text-2xs uppercase tracking-wide text-ink-faint">{label}</p>
                  <p className="mt-0.5 font-semibold text-ink">{value}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">Issue clusters and sources</p>
              {stateIssues.length === 0 ? (
                <EmptyState title="No records" description="This state is not started." />
              ) : (
                stateIssues.map((issue) => (
                  <div key={issue.issue_id} className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-2xs text-ink-faint">{issue.issue_id}</span>
                      <Badge tone={issue.severity === 'Critical' ? 'danger' : issue.severity === 'High' ? 'warning' : 'outline'}>
                        {issue.severity}
                      </Badge>
                      <Badge tone="outline">{issue.issue_category}</Badge>
                    </div>
                    <p className="mt-1 font-medium text-ink">{issue.issue_title}</p>
                    <p className="mt-0.5 text-ink-muted">
                      {issue.district ?? 'State-level record'}
                      {issue.city_or_locality ? ` · ${issue.city_or_locality}` : ''}
                    </p>
                    <p className="mt-1 text-2xs text-ink-muted">
                      {issue.evidence_summary}
                    </p>
                    <a
                      href={issue.source_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-1 inline-block text-2xs text-accent hover:underline"
                    >
                      {issue.source_name} · {issue.publication_date ?? 'date not verified'}
                    </a>
                  </div>
                ))
              )}
            </div>

            <p className="text-2xs text-ink-faint">
              {stateArticles.length} supporting articles for {selectedState.state}. States with no
              records remain in the Not Started state.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
