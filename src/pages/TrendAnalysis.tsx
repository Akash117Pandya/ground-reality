import { useMemo, useState } from 'react'
import { Download, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { activityRecords } from '@/data/activity'
import { constituencies } from '@/data/constituencies'
import { resolveDashboardRange, buildMapPoints, previousRange } from '@/utils/dashboardMetrics'
import {
  buildCategoryTrends,
  buildGeoTrends,
  buildPersistence,
  buildTrendPoints,
  detectAnomalies,
  detectEmergingIssues,
  filterTrendRecords,
  type Anomaly,
  type EmergingIssue,
  type PersistenceRow,
} from '@/utils/trendComparative'
import { formatDateTime, formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { RealWorldTrendPanel } from '@/components/realworld/panels'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { HotspotMap } from '@/components/dashboard/HotspotMap'

const ISSUE_CATEGORIES = [
  'Water Supply',
  'Road Infrastructure',
  'Traffic Congestion',
  'Electricity',
  'Waste Management',
  'Healthcare',
  'Education',
  'Employment',
  'Public Transport',
  'Sanitation',
] as const

export default function TrendAnalysis() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const previous = previousRange(range)
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [comparePrevious, setComparePrevious] = useState(true)
  const [series, setSeries] = useState({ total: true, uniqueIssues: true, complaint: false, news: false, social: false })
  const [geoCategory, setGeoCategory] = useState('all')
  const [selectedEmerging, setSelectedEmerging] = useState<EmergingIssue | null>(null)
  const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null)
  const [selectedPersistence, setSelectedPersistence] = useState<PersistenceRow | null>(null)

  const currentRecords = useMemo(() => filterTrendRecords(
    activityRecords,
    selectedConstituencyId,
    range,
    categoryFilter === 'all' ? null : (categoryFilter as any),
    sourceFilter as any,
    severityFilter,
  ), [selectedConstituencyId, range, categoryFilter, sourceFilter, severityFilter])

  const previousRecords = useMemo(() => filterTrendRecords(
    activityRecords,
    selectedConstituencyId,
    previous,
    categoryFilter === 'all' ? null : (categoryFilter as any),
    sourceFilter as any,
    severityFilter,
  ), [selectedConstituencyId, previous, categoryFilter, sourceFilter, severityFilter])

  const trendPoints = useMemo(() => buildTrendPoints(currentRecords, range, granularity), [currentRecords, range, granularity])
  const categoryTrends = useMemo(() => buildCategoryTrends(currentRecords, previousRecords), [currentRecords, previousRecords])
  const emerging = useMemo(() => detectEmergingIssues(currentRecords), [currentRecords])
  const anomalies = useMemo(() => detectAnomalies(currentRecords, selectedConstituencyId ? (constituencies.find((item) => item.constituency_id === selectedConstituencyId)?.constituency_name ?? selectedConstituencyId) : 'All constituencies'), [currentRecords, selectedConstituencyId])
  const persistence = useMemo(() => buildPersistence(currentRecords, range), [currentRecords, range])
  const geoTrends = useMemo(() => buildGeoTrends(
    filterTrendRecords(activityRecords, selectedConstituencyId, range, geoCategory === 'all' ? null : (geoCategory as any), 'all', 'all'),
    filterTrendRecords(activityRecords, selectedConstituencyId, previous, geoCategory === 'all' ? null : (geoCategory as any), 'all', 'all'),
  ), [selectedConstituencyId, range, previous, geoCategory])

  const geoMapPoints = useMemo(() => buildMapPoints(filterTrendRecords(activityRecords, selectedConstituencyId, range, geoCategory === 'all' ? null : (geoCategory as any), 'all', 'all')), [selectedConstituencyId, range, geoCategory])

  const totalReports = currentRecords.length
  const uniqueIssues = new Set(currentRecords.map((record) => record.issue_id)).size
  const reportingGrowth = previousRecords.length === 0 ? (totalReports > 0 ? null : 0) : Math.round(((totalReports - previousRecords.length) / previousRecords.length) * 100)
  const increasingCount = categoryTrends.filter((row) => row.direction === 'Increasing' || row.direction === 'Newly Emerging').length
  const decliningCount = categoryTrends.filter((row) => row.direction === 'Decreasing').length

  const exportCsv = () => {
    const header = ['period', 'total', 'uniqueIssues', 'complaint', 'social', 'news', 'citizen']
    const rows = trendPoints.map((point) => [point.period, point.total, point.uniqueIssues, point.complaint, point.social, point.news, point.citizen])
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'trend-analysis.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Trend Analysis"
        description="Identify emerging patterns, understand historical changes and monitor how constituency-level issues evolve over time."
        eyebrow={
          <>
            <Badge tone="outline">Analytics</Badge>
            <Badge tone="accent">Core module · Stage 3</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportCsv}>
              Export report
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Period: {range.label}
            </span>
          </>
        }
      />

      <Card>
        <CardBody className="grid grid-cols-1 gap-2 md:grid-cols-6">
          <Select value={granularity} onChange={(value) => setGranularity(value as 'daily' | 'weekly' | 'monthly')} options={[{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }]} size="sm" />
          <Select value={categoryFilter} onChange={setCategoryFilter} options={[{ value: 'all', label: 'All categories' }, ...ISSUE_CATEGORIES.map((category) => ({ value: category, label: category }))]} size="sm" />
          <Select value={sourceFilter} onChange={setSourceFilter} options={[{ value: 'all', label: 'All sources' }, { value: 'complaint', label: 'Complaints' }, { value: 'social', label: 'Social' }, { value: 'news', label: 'News' }, { value: 'citizen', label: 'Citizen' }]} size="sm" />
          <Select value={severityFilter} onChange={setSeverityFilter} options={[{ value: 'all', label: 'All severities' }, { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }, { value: 'critical', label: 'Critical' }]} size="sm" />
          <label className="flex items-center gap-2 text-xs text-ink-muted">
            <input type="checkbox" checked={comparePrevious} onChange={(event) => setComparePrevious(event.target.checked)} />
            Compare previous period
          </label>
          <div className="text-xs text-ink-muted">Records: {formatNumber(currentRecords.length)}</div>
        </CardBody>
      </Card>

      <RealWorldTrendPanel />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Reports" value={formatNumber(totalReports)} icon={<TrendingUp size={16} />} tone="accent" tooltip="Raw records in scope." footnote="Synthetic data." />
        <KpiCard label="Unique Issue Clusters" value={formatNumber(uniqueIssues)} icon={<TrendingUp size={16} />} tone="info" tooltip="Distinct issue identifiers." footnote="Deduplicated." />
        <KpiCard label="Reporting Growth %" value={reportingGrowth === null ? 'N/A' : `${reportingGrowth}%`} icon={<TrendingUp size={16} />} tone="success" tooltip="Current vs previous period." footnote="Zero denominators handled." />
        <KpiCard label="Emerging Issues" value={formatNumber(emerging.length)} icon={<TrendingUp size={16} />} tone="warning" tooltip="Issues with unusual recent growth." footnote="Deterministic baseline." />
        <KpiCard label="Increasing Issues" value={formatNumber(increasingCount)} icon={<TrendingUp size={16} />} tone="danger" tooltip="Categories above threshold." footnote="Configurable threshold." />
        <KpiCard label="Declining Issues" value={formatNumber(decliningCount)} icon={<TrendingUp size={16} />} tone="info" tooltip="Categories below threshold." footnote="Configurable threshold." />
      </div>

      <Card>
        <CardHeader title="Historical reporting trends" subtitle="Aggregated by selected granularity." />
        <CardBody className="space-y-3">
          <div className="flex flex-wrap gap-3 text-xs text-ink-muted">
            {(['total', 'uniqueIssues', 'complaint', 'news', 'social'] as const).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input type="checkbox" checked={series[key]} onChange={(event) => setSeries((previous) => ({ ...previous, [key]: event.target.checked }))} />
                {key === 'uniqueIssues' ? 'Unique issues' : key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
            ))}
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendPoints} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                <XAxis dataKey="period" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={40} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                {series.total && <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} dot={false} name="Total" />}
                {series.uniqueIssues && <Line type="monotone" dataKey="uniqueIssues" stroke="#1F9D63" strokeWidth={2} dot={false} name="Unique issues" />}
                {series.complaint && <Line type="monotone" dataKey="complaint" stroke="#B23C39" strokeWidth={2} dot={false} name="Complaints" />}
                {series.news && <Line type="monotone" dataKey="news" stroke="#8B5CF6" strokeWidth={2} dot={false} name="News" />}
                {series.social && <Line type="monotone" dataKey="social" stroke="#C99A2E" strokeWidth={2} dot={false} name="Social" />}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Issue category trends" subtitle="Current vs previous period." />
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Current</th>
                  <th className="px-3 py-2">Previous</th>
                  <th className="px-3 py-2">Change</th>
                  <th className="px-3 py-2">Change %</th>
                  <th className="px-3 py-2">Unique clusters</th>
                  <th className="px-3 py-2">Severity score</th>
                  <th className="px-3 py-2">Direction</th>
                </tr>
              </thead>
              <tbody>
                {categoryTrends.map((row) => (
                  <tr key={row.category} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 font-medium text-ink">{row.category}</td>
                    <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.current)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.previous)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink">{row.change >= 0 ? '+' : ''}{row.change}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{row.changePercent === null ? 'N/A' : `${row.changePercent}%`}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.uniqueIssues)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{row.severityScore}</td>
                    <td className="px-3 py-2 text-ink-muted">{row.direction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Emerging issue detection" subtitle="Issues with unusual recent growth." />
          <CardBody>
            {emerging.length === 0 ? (
              <EmptyState title="No emerging issues" description="No issue shows unusual recent growth." />
            ) : (
              <div className="space-y-2">
                {emerging.map((item) => (
                  <button key={item.issueId} type="button" onClick={() => setSelectedEmerging(item)} className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4]">
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-2xs text-ink-muted">{item.constituency} · {item.affectedLocalities} localities · baseline {item.baselineVolume}</p>
                    <p className="mt-1 text-2xs text-ink-muted">Change: {item.changePercent === null ? 'N/A' : `${item.changePercent}%`}</p>
                  </button>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Anomaly detection" subtitle="Statistical anomalies, not verified events." />
          <CardBody>
            {anomalies.length === 0 ? (
              <EmptyState title="No anomalies" description="No day exceeds the anomaly threshold." />
            ) : (
              <div className="space-y-2">
                {anomalies.map((item) => (
                  <button key={item.anomalyId} type="button" onClick={() => setSelectedAnomaly(item)} className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4]">
                    <p className="text-sm font-semibold text-ink">{item.period} · {item.category}</p>
                    <p className="mt-1 text-2xs text-ink-muted">Expected {item.expected}, observed {item.observed}, deviation {item.deviation}</p>
                  </button>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Geographic trend analysis" subtitle="Ward-level changes." />
        <CardBody className="space-y-3">
          <Select value={geoCategory} onChange={setGeoCategory} options={[{ value: 'all', label: 'All categories' }, ...ISSUE_CATEGORIES.map((category) => ({ value: category, label: category }))]} size="sm" />
          <HotspotMap points={geoMapPoints} selectedCategory={null} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">Ward</th>
                  <th className="px-3 py-2">Constituency</th>
                  <th className="px-3 py-2">Current</th>
                  <th className="px-3 py-2">Previous</th>
                  <th className="px-3 py-2">Change</th>
                  <th className="px-3 py-2">State</th>
                </tr>
              </thead>
              <tbody>
                {geoTrends.slice(0, 12).map((row) => (
                  <tr key={row.ward} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 text-ink">{row.ward}</td>
                    <td className="px-3 py-2 text-ink-muted">{row.constituency}</td>
                    <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.current)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.previous)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink">{row.change >= 0 ? '+' : ''}{row.change}</td>
                    <td className="px-3 py-2 text-ink-muted">{row.state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Persistence analysis" subtitle="How long issue clusters remain active." />
          <CardBody>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Issue</th>
                    <th className="px-3 py-2">First observed</th>
                    <th className="px-3 py-2">Last observed</th>
                    <th className="px-3 py-2">Duration</th>
                    <th className="px-3 py-2">Records</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {persistence.slice(0, 12).map((row) => (
                    <tr key={row.issueId} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-medium text-ink">{row.title}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(row.firstObserved)}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(row.lastObserved)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{row.durationDays} days</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.reportCount)}</td>
                      <td className="px-3 py-2 text-ink-muted">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Source-level trend analysis" subtitle="Complaints, news and social discussions." />
          <CardBody>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendPoints} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="period" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={40} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="complaint" stackId="a" fill="#B23C39" />
                  <Bar dataKey="news" stackId="a" fill="#8B5CF6" />
                  <Bar dataKey="social" stackId="a" fill="#C99A2E" />
                  <Bar dataKey="citizen" stackId="a" fill="#1F9D63" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      <Modal open={Boolean(selectedEmerging)} onClose={() => setSelectedEmerging(null)} title="Emerging issue detail" width="max-w-3xl" footer={<Button size="sm" onClick={() => setSelectedEmerging(null)}>Close</Button>}>
        {selectedEmerging && (
          <div className="space-y-3 text-xs text-ink-muted">
            <p className="text-sm font-semibold text-ink">{selectedEmerging.title}</p>
            <p>Constituency: {selectedEmerging.constituency}</p>
            <p>First observed: {formatDateTime(selectedEmerging.firstObserved)}</p>
            <p>Current volume: {formatNumber(selectedEmerging.currentVolume)}</p>
            <p>Baseline: {formatNumber(selectedEmerging.baselineVolume)}</p>
            <p>Change: {selectedEmerging.changePercent === null ? 'N/A' : `${selectedEmerging.changePercent}%`}</p>
            <p>Affected localities: {formatNumber(selectedEmerging.affectedLocalities)}</p>
            <p>Severity score: {selectedEmerging.severityScore}</p>
            <p>Detection reason: {selectedEmerging.detectionReason}</p>
            <p>Supporting records: {selectedEmerging.supportingIds.join(', ')}</p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedAnomaly)} onClose={() => setSelectedAnomaly(null)} title="Anomaly detail" width="max-w-3xl" footer={<Button size="sm" onClick={() => setSelectedAnomaly(null)}>Close</Button>}>
        {selectedAnomaly && (
          <div className="space-y-3 text-xs text-ink-muted">
            <p className="text-sm font-semibold text-ink">{selectedAnomaly.period}</p>
            <p>Category: {selectedAnomaly.category}</p>
            <p>Scope: {selectedAnomaly.scope}</p>
            <p>Expected: {selectedAnomaly.expected}</p>
            <p>Observed: {selectedAnomaly.observed}</p>
            <p>Deviation: {selectedAnomaly.deviation}</p>
            <p>Methodology: {selectedAnomaly.methodology}</p>
            <p>Evidence: {selectedAnomaly.evidenceIds.join(', ')}</p>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(selectedPersistence)} onClose={() => setSelectedPersistence(null)} title="Persistence detail" width="max-w-3xl" footer={<Button size="sm" onClick={() => setSelectedPersistence(null)}>Close</Button>}>
        {selectedPersistence && (
          <div className="space-y-3 text-xs text-ink-muted">
            <p className="text-sm font-semibold text-ink">{selectedPersistence.title}</p>
            <p>First observed: {formatDateTime(selectedPersistence.firstObserved)}</p>
            <p>Last observed: {formatDateTime(selectedPersistence.lastObserved)}</p>
            <p>Duration: {selectedPersistence.durationDays} days</p>
            <p>Records: {formatNumber(selectedPersistence.reportCount)}</p>
            <p>Status: {selectedPersistence.status}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}