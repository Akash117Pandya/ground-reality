import { useMemo, useState } from 'react'
import { Download, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { activityRecords } from '@/data/activity'
import { constituencies } from '@/data/constituencies'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import { computeComparison } from '@/utils/trendComparative'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { RealWorldStateComparePanel } from '@/components/realworld/panels'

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

const SOURCES = [
  { value: 'complaint', label: 'Complaints' },
  { value: 'social', label: 'Social' },
  { value: 'news', label: 'News' },
  { value: 'citizen', label: 'Citizen' },
]

interface SavedComparison {
  id: string
  name: string
  type: string
  entities: string[]
  metric: string
  savedAt: string
}

export default function ComparativeAnalytics() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const [comparisonType, setComparisonType] = useState('constituency')
  const [entity1, setEntity1] = useState('')
  const [entity2, setEntity2] = useState('')
  const [entity3, setEntity3] = useState('')
  const [metric, setMetric] = useState('totalRecords')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [savedComparisons, setSavedComparisons] = useLocalStorage<SavedComparison[]>('cp.savedComparisons', [])
  const [saveName, setSaveName] = useState('')
  const [showSave, setShowSave] = useState(false)

  const districts = useMemo(() => Array.from(new Set(constituencies.map((item) => item.district))), [constituencies])
  const wards = useMemo(() => Array.from(new Set(activityRecords.map((record) => record.ward))).sort(), [activityRecords])

  const entityOptions = useMemo(() => {
    if (comparisonType === 'constituency') return constituencies.map((item) => ({ value: item.constituency_id, label: item.constituency_name }))
    if (comparisonType === 'district') return districts.map((item) => ({ value: item, label: item }))
    if (comparisonType === 'ward') return wards.map((item) => ({ value: item, label: item }))
    if (comparisonType === 'category') return ISSUE_CATEGORIES.map((item) => ({ value: item, label: item }))
    if (comparisonType === 'source') return SOURCES
    return [{ value: 'Current period', label: 'Current period' }, { value: 'Previous period', label: 'Previous period' }]
  }, [comparisonType, districts, wards])

  const entities = useMemo(() => {
    if (comparisonType === 'period') return ['Current period', 'Previous period']
    return [entity1, entity2, entity3].filter(Boolean)
  }, [comparisonType, entity1, entity2, entity3])

  const rows = useMemo(() => computeComparison(
    comparisonType,
    entities,
    range,
    categoryFilter === 'all' ? null : (categoryFilter as any),
    sourceFilter as any,
    selectedConstituencyId,
  ), [comparisonType, entities, range, categoryFilter, sourceFilter, selectedConstituencyId])

  const chartData = useMemo(() => rows.map((row) => ({ name: row.entity, value: Number(row[metric as keyof typeof row] ?? 0) })), [rows, metric])

  const insight = useMemo(() => {
    if (rows.length < 2) return ''
    const first = rows[0]
    const second = rows[1]
    return `${first.entity} has ${first.totalRecords} total records versus ${second.totalRecords} for ${second.entity}. ${first.pendingComplaints} pending complaints are recorded for ${first.entity} versus ${second.pendingComplaints} for ${second.entity}.`
  }, [rows])

  const saveComparison = () => {
    if (!saveName.trim() || entities.length === 0) return
    setSavedComparisons((previous) => [
      {
        id: `CMP-${Date.now()}`,
        name: saveName.trim(),
        type: comparisonType,
        entities,
        metric,
        savedAt: new Date().toISOString(),
      },
      ...previous,
    ])
    setSaveName('')
    setShowSave(false)
  }

  const reopenComparison = (item: SavedComparison) => {
    setComparisonType(item.type)
    setMetric(item.metric)
    if (item.type !== 'period') {
      setEntity1(item.entities[0] ?? '')
      setEntity2(item.entities[1] ?? '')
      setEntity3(item.entities[2] ?? '')
    }
  }

  const deleteComparison = (id: string) => {
    setSavedComparisons((previous) => previous.filter((item) => item.id !== id))
  }

  const exportCsv = () => {
    if (rows.length === 0) return
    const header = ['entity', 'totalRecords', 'uniqueIssues', 'activeIssues', 'criticalIssues', 'pendingComplaints', 'resolvedComplaints', 'resolutionRate', 'avgResolutionTime', 'reportingGrowth', 'geographicCoverage']
    const csvRows = rows.map((row) => header.map((key) => String(row[key as keyof typeof row] ?? '')))
    const csv = [header.join(','), ...csvRows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'comparative-analytics.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Comparative Analytics"
        description="Compare constituencies, issue categories, reporting patterns and data sources using consistent analytical metrics."
        eyebrow={
          <>
            <Badge tone="outline">Analytics</Badge>
            <Badge tone="accent">Core module · Stage 3</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportCsv} disabled={rows.length === 0}>
              Export report
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setShowSave(true)}>
              Save comparison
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
          <Select value={comparisonType} onChange={setComparisonType} options={[
            { value: 'constituency', label: 'Constituency vs Constituency' },
            { value: 'district', label: 'District vs District' },
            { value: 'category', label: 'Category vs Category' },
            { value: 'period', label: 'Current vs Previous' },
            { value: 'source', label: 'Source vs Source' },
            { value: 'ward', label: 'Ward vs Ward' },
          ]} size="sm" />
          {comparisonType !== 'period' && (
            <>
              <Select value={entity1} onChange={setEntity1} options={[{ value: '', label: 'First entity' }, ...entityOptions]} size="sm" />
              <Select value={entity2} onChange={setEntity2} options={[{ value: '', label: 'Second entity' }, ...entityOptions]} size="sm" />
              <Select value={entity3} onChange={setEntity3} options={[{ value: '', label: 'Third entity (optional)' }, ...entityOptions]} size="sm" />
            </>
          )}
          <Select value={metric} onChange={setMetric} options={[
            { value: 'totalRecords', label: 'Total Records' },
            { value: 'uniqueIssues', label: 'Unique Issues' },
            { value: 'activeIssues', label: 'Active Issues' },
            { value: 'criticalIssues', label: 'Critical Issues' },
            { value: 'pendingComplaints', label: 'Pending Complaints' },
            { value: 'resolvedComplaints', label: 'Resolved Complaints' },
            { value: 'resolutionRate', label: 'Resolution Rate' },
            { value: 'avgResolutionTime', label: 'Avg Resolution Time' },
            { value: 'reportingGrowth', label: 'Reporting Growth' },
            { value: 'geographicCoverage', label: 'Geographic Coverage' },
          ]} size="sm" />
          <Select value={categoryFilter} onChange={setCategoryFilter} options={[{ value: 'all', label: 'All categories' }, ...ISSUE_CATEGORIES.map((category) => ({ value: category, label: category }))]} size="sm" />
          <Select value={sourceFilter} onChange={setSourceFilter} options={[{ value: 'all', label: 'All sources' }, ...SOURCES]} size="sm" />
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <KpiCard key={row.entity} label={row.entity} value={formatNumber(row.totalRecords)} icon={<TrendingUp size={16} />} tone="accent" tooltip="Total records for this entity." footnote="Synthetic data." />
        ))}
      </div>

      <RealWorldStateComparePanel />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Comparison chart" subtitle="Selected metric by entity." />
          <CardBody>
            {rows.length === 0 ? (
              <EmptyState title="No entities selected" description="Select at least one entity to compare." />
            ) : (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Analytical insight" subtitle="Deterministic summary." />
          <CardBody>
            {rows.length < 2 ? (
              <EmptyState title="Need two entities" description="Select at least two entities for a comparison summary." />
            ) : (
              <p className="text-sm text-ink-muted">{insight}</p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Comparison table" subtitle="Consistent metrics across selected entities." />
        <CardBody>
          {rows.length === 0 ? (
            <EmptyState title="No comparison" description="Select entities to compare." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Entity</th>
                    <th className="px-3 py-2">Total records</th>
                    <th className="px-3 py-2">Unique issues</th>
                    <th className="px-3 py-2">Active issues</th>
                    <th className="px-3 py-2">Critical issues</th>
                    <th className="px-3 py-2">Pending complaints</th>
                    <th className="px-3 py-2">Resolved complaints</th>
                    <th className="px-3 py-2">Resolution rate</th>
                    <th className="px-3 py-2">Avg resolution time</th>
                    <th className="px-3 py-2">Reporting growth</th>
                    <th className="px-3 py-2">Geographic coverage</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.entity} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-medium text-ink">{row.entity}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.totalRecords)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.uniqueIssues)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.activeIssues)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.criticalIssues)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.pendingComplaints)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.resolvedComplaints)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.resolutionRate}%</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.avgResolutionTime === null ? 'N/A' : `${row.avgResolutionTime} days`}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.reportingGrowth === null ? 'N/A' : `${row.reportingGrowth}%`}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.geographicCoverage)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Period trend comparison" subtitle="Selected metric across the comparison period." />
        <CardBody>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows.map((row, index) => ({ name: row.entity, value: Number(row[metric as keyof typeof row] ?? 0), index }))} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Saved comparisons" subtitle="Persisted in browser storage." />
        <CardBody>
          {savedComparisons.length === 0 ? (
            <EmptyState title="No saved comparisons" description="Save a comparison to reopen it later." />
          ) : (
            <div className="space-y-2">
              {savedComparisons.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-md border border-line bg-[#FBFCFE] p-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 text-2xs text-ink-muted">{item.type} · {item.entities.join(', ')}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => reopenComparison(item)}>Open</Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteComparison(item.id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Modal open={showSave} onClose={() => setShowSave(false)} title="Save comparison" width="max-w-md" footer={
        <>
          <Button size="sm" variant="secondary" onClick={() => setShowSave(false)}>Cancel</Button>
          <Button size="sm" onClick={saveComparison}>Save</Button>
        </>
      }>
        <div className="space-y-2">
          <input
            value={saveName}
            onChange={(event) => setSaveName(event.target.value)}
            placeholder="Comparison name"
            className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent"
          />
        </div>
      </Modal>
    </div>
  )
}