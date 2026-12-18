import { useEffect, useMemo, useState } from 'react'
import {
  Download,
  ClipboardList,
  Search,
  Play,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { citizenReports } from '@/data/reports'
import { constituencies } from '@/data/constituencies'
import { diffDays, resolveDashboardRange } from '@/utils/dashboardMetrics'
import {
  applyInteraction,
  averageResolutionDays,
  complaintsFromReports,
  complaintsToActivityRecords,
  departmentList,
  duplicateCandidates,
  issueAssociations,
  medianResolutionDays,
  overdueComplaints,
  severityRank,
  type Complaint,
  type ComplaintInteraction,
  type ComplaintStatusHistory,
} from '@/utils/complaintAnalysis'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { formatDateTime, formatNumber } from '@/utils/format'
import { runAgentSimulation } from '@/utils/agentCenter'
import type { AgentExecution, AgentInsight } from '@/utils/agentCenter'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { HotspotMap } from '@/components/dashboard/HotspotMap'
import { CitizenIntakePanel } from '@/components/reporting/CitizenReportingPanels'

const STATUS_COLORS: Record<string, string> = {
  Submitted: '#64748B',
  'Under Review': '#3B82F6',
  Assigned: '#8B5CF6',
  'In Progress': '#C99A2E',
  Resolved: '#1F9D63',
  Closed: '#17A398',
  Rejected: '#B23C39',
}

export default function ComplaintAnalysis() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const baseComplaints = useMemo(() => complaintsFromReports(citizenReports), [])
  const [interactions, setInteractions] = useLocalStorage<Record<string, ComplaintInteraction>>('cp.complaintInteractions', {})
  const complaints = useMemo(() => baseComplaints.map((complaint) => applyInteraction(complaint, interactions[complaint.complaint_id])), [baseComplaints, interactions])

  const scopedComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const key = complaint.submitted_at.slice(0, 10)
      const inConstituency = selectedConstituencyId ? complaint.constituency_id === selectedConstituencyId : true
      return inConstituency && key >= range.startKey && key <= range.endKey
    })
  }, [complaints, selectedConstituencyId, range.startKey, range.endKey])

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [geographicFilter, setGeographicFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<'newest' | 'oldest' | 'severity' | 'resolution'>('newest')
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [duplicateCandidate, setDuplicateCandidate] = useState<any>(null)
  const [agentRunning, setAgentRunning] = useState(false)
  const [trendGranularity, setTrendGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [resolutionGranularity, setResolutionGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily')

  const [executions, setExecutions] = useLocalStorage<AgentExecution[]>('cp.agentExecutions', [])
  const [insights, setInsights] = useLocalStorage<AgentInsight[]>('cp.agentInsights', [])
  const [, setActivityEvents] = useLocalStorage<any[]>('cp.agentActivity', [])

  const pageSize = 8

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = scopedComplaints.filter((complaint) => {
      if (categoryFilter !== 'all' && complaint.issue_category !== categoryFilter) return false
      if (departmentFilter !== 'all' && complaint.department_id !== departmentFilter) return false
      if (statusFilter !== 'all' && complaint.status !== statusFilter) return false
      if (severityFilter !== 'all' && complaint.severity !== severityFilter) return false
      if (geographicFilter !== 'all' && complaint.ward !== geographicFilter) return false
      if (query) {
        const haystack = `${complaint.complaint_id} ${complaint.complaint_title} ${complaint.description} ${complaint.ward}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
    const sorted = filtered.slice().sort((a, b) => {
      if (sort === 'oldest') return a.submitted_at.localeCompare(b.submitted_at)
      if (sort === 'severity') return severityRank(b.severity) - severityRank(a.severity)
      if (sort === 'resolution') {
        const left = a.resolved_at ? 1 : 0
        const right = b.resolved_at ? 1 : 0
        return right - left
      }
      return b.submitted_at.localeCompare(a.submitted_at)
    })
    return sorted
  }, [scopedComplaints, search, categoryFilter, departmentFilter, statusFilter, severityFilter, geographicFilter, sort])

  const totalPages = Math.max(1, Math.ceil(filteredComplaints.length / pageSize))
  const pagedComplaints = filteredComplaints.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage(1)
  }, [search, categoryFilter, departmentFilter, statusFilter, severityFilter, geographicFilter, sort])

  const totalComplaints = filteredComplaints.length
  const pendingComplaints = filteredComplaints.filter((complaint) => ['Submitted', 'Under Review', 'Assigned', 'In Progress'].includes(complaint.status)).length
  const resolvedComplaints = filteredComplaints.filter((complaint) => complaint.status === 'Resolved' || complaint.status === 'Closed').length
  const criticalComplaints = filteredComplaints.filter((complaint) => complaint.severity === 'critical').length
  const avgResolution = averageResolutionDays(filteredComplaints)
  const eligible = filteredComplaints.filter((complaint) => complaint.status !== 'Rejected').length
  const resolutionRate = eligible > 0 ? Math.round((resolvedComplaints / eligible) * 100) : 0

  const categoryAnalysis = useMemo(() => {
    return Array.from(new Set(filteredComplaints.map((complaint) => complaint.issue_category))).map((category) => {
      const items = filteredComplaints.filter((complaint) => complaint.issue_category === category)
      const pending = items.filter((complaint) => ['Submitted', 'Under Review', 'Assigned', 'In Progress'].includes(complaint.status)).length
      const resolved = items.filter((complaint) => complaint.status === 'Resolved' || complaint.status === 'Closed').length
      const avgSeverity = items.reduce((sum, complaint) => sum + severityRank(complaint.severity), 0) / Math.max(1, items.length)
      return {
        category,
        total: items.length,
        unique: items.length,
        pending,
        resolved,
        averageSeverity: Math.round(avgSeverity * 10) / 10,
        percentage: totalComplaints > 0 ? (items.length / totalComplaints) * 100 : 0,
      }
    }).sort((a, b) => b.total - a.total)
  }, [filteredComplaints, totalComplaints])

  const statusDistribution = useMemo(() => {
    const counts = new Map<string, number>()
    for (const complaint of filteredComplaints) counts.set(complaint.status, (counts.get(complaint.status) ?? 0) + 1)
    return Array.from(counts.entries()).map(([status, count]) => ({ status, count, percentage: totalComplaints > 0 ? (count / totalComplaints) * 100 : 0 }))
  }, [filteredComplaints, totalComplaints])

  const departmentPerformance = useMemo(() => {
    return departmentList().map((department) => {
      const items = filteredComplaints.filter((complaint) => complaint.department_id === department.department_id)
      const pending = items.filter((complaint) => ['Submitted', 'Under Review', 'Assigned', 'In Progress'].includes(complaint.status)).length
      const resolved = items.filter((complaint) => complaint.status === 'Resolved' || complaint.status === 'Closed').length
      const overdue = overdueComplaints(items, range.endKey).length
      return {
        department_id: department.department_id,
        department_name: department.department_name,
        total: items.length,
        pending,
        resolved,
        resolutionRate: items.length > 0 ? Math.round((resolved / items.length) * 100) : 0,
        avgResolutionTime: averageResolutionDays(items),
        overdue,
      }
    }).filter((row) => row.total > 0)
  }, [filteredComplaints, range.endKey])

  const resolutionStats = useMemo(() => {
    const resolved = filteredComplaints.filter((complaint) => complaint.resolved_at)
    const values = resolved.map((complaint) => diffDays(complaint.submitted_at.slice(0, 10), complaint.resolved_at!.slice(0, 10)))
    const withinTarget = resolved.filter((complaint) => diffDays(complaint.submitted_at.slice(0, 10), complaint.resolved_at!.slice(0, 10)) <= complaint.service_target_days).length
    return {
      average: averageResolutionDays(filteredComplaints),
      median: medianResolutionDays(filteredComplaints),
      fastest: values.length ? Math.min(...values) : null,
      longest: values.length ? Math.max(...values) : null,
      withinTarget,
      overdue: overdueComplaints(filteredComplaints, range.endKey).length,
    }
  }, [filteredComplaints, range.endKey])

  const overdueList = useMemo(() => overdueComplaints(filteredComplaints, range.endKey), [filteredComplaints, range.endKey])

  const duplicates = useMemo(() => duplicateCandidates(filteredComplaints), [filteredComplaints])

  const mapPoints = useMemo(() => {
    return filteredComplaints.map((complaint) => ({
      issueId: complaint.complaint_id,
      title: complaint.complaint_title,
      category: complaint.issue_category,
      severity: complaint.severity,
      ward: complaint.ward,
      constituencyName: constituencies.find((item) => item.constituency_id === complaint.constituency_id)?.constituency_name ?? 'Unknown',
      latitude: complaint.latitude,
      longitude: complaint.longitude,
      count: 1,
    }))
  }, [filteredComplaints])

  const trendData = useMemo(() => {
    const buckets = new Map<string, { incoming: number; resolved: number; pending: number; critical: number }>()
    const addBucket = (key: string) => {
      if (!buckets.has(key)) buckets.set(key, { incoming: 0, resolved: 0, pending: 0, critical: 0 })
      return buckets.get(key)!
    }
    for (const complaint of filteredComplaints) {
      const dayKey = complaint.submitted_at.slice(0, 10)
      const key = trendGranularity === 'daily' ? dayKey : trendGranularity === 'weekly' ? dayKey.slice(0, 7) : dayKey.slice(0, 7)
      const bucket = addBucket(key)
      bucket.incoming += 1
      if (complaint.severity === 'critical') bucket.critical += 1
    }
    for (const complaint of filteredComplaints.filter((item) => item.resolved_at)) {
      const dayKey = complaint.resolved_at!.slice(0, 10)
      const key = trendGranularity === 'daily' ? dayKey : dayKey.slice(0, 7)
      const bucket = buckets.get(key)
      if (bucket) bucket.resolved += 1
    }
    for (const complaint of filteredComplaints) {
      const dayKey = complaint.submitted_at.slice(0, 10)
      const key = trendGranularity === 'daily' ? dayKey : dayKey.slice(0, 7)
      const bucket = buckets.get(key)
      if (bucket && ['Submitted', 'Under Review', 'Assigned', 'In Progress'].includes(complaint.status)) bucket.pending += 1
    }
    return Array.from(buckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, values]) => ({ date: key.slice(5), ...values }))
  }, [filteredComplaints, trendGranularity])

  const resolutionTrend = useMemo(() => {
    const buckets = new Map<string, number>()
    for (const complaint of filteredComplaints.filter((item) => item.resolved_at)) {
      const key = resolutionGranularity === 'daily' ? complaint.resolved_at!.slice(0, 10) : complaint.resolved_at!.slice(0, 7)
      buckets.set(key, (buckets.get(key) ?? 0) + 1)
    }
    return Array.from(buckets.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([key, count]) => ({ date: key.slice(5), resolved: count }))
  }, [filteredComplaints, resolutionGranularity])

  const topWards = useMemo(() => {
    const counts = new Map<string, number>()
    for (const complaint of filteredComplaints) counts.set(complaint.ward, (counts.get(complaint.ward) ?? 0) + 1)
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8)
  }, [filteredComplaints])

  const issueLinks = useMemo(() => issueAssociations(filteredComplaints), [filteredComplaints])

  const complaintExecutions = executions.filter((execution) => execution.agent_id === 'complaint')
  const complaintInsights = insights.filter((insight) => insight.agent_id === 'complaint')

  const runComplaintAgent = async () => {
    setAgentRunning(true)
    const result = runAgentSimulation('complaint', complaintsToActivityRecords(filteredComplaints) as any, selectedConstituencyId)
    await new Promise((resolve) => window.setTimeout(resolve, result.durationMs))
    setExecutions((previous) => [
      {
        execution_id: `EXEC-${Date.now()}-complaint`,
        agent_id: 'complaint',
        task_id: `TASK-COMPLAINT-${Date.now()}`,
        status: 'completed',
        records_processed: result.recordsProcessed,
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        duration_ms: result.durationMs,
        output_refs: result.insights.map((insight) => insight.insight_id),
      },
      ...previous,
    ])
    setInsights((previous) => [...result.insights, ...previous])
    setActivityEvents((previous) => [
      {
        event_id: `EVT-${Date.now()}-complaint`,
        timestamp: new Date().toISOString(),
        agent_id: 'complaint',
        action: `Complaint Analysis Agent completed analysis of ${result.recordsProcessed} records.`,
        status: 'completed',
        task_id: `TASK-COMPLAINT-${Date.now()}`,
      },
      ...previous,
    ])
    setAgentRunning(false)
  }

  const updateInteraction = (complaintId: string, patch: Partial<ComplaintInteraction>, historyEntry?: ComplaintStatusHistory, note?: string) => {
    setInteractions((previous) => {
      const current = previous[complaintId] ?? { notes: [], history: [] }
      const next: ComplaintInteraction = {
        ...current,
        ...patch,
        notes: note ? [...current.notes, note] : current.notes,
        history: historyEntry ? [...current.history, historyEntry] : current.history,
      }
      return { ...previous, [complaintId]: next }
    })
  }

  const exportCsv = () => {
    const header = ['complaint_id', 'title', 'category', 'constituency', 'ward', 'department', 'severity', 'submitted_at', 'status', 'resolved_at']
    const rows = filteredComplaints.map((complaint) => [
      complaint.complaint_id,
      `"${complaint.complaint_title.replace(/"/g, '""')}"`,
      complaint.issue_category,
      complaint.constituency_id,
      complaint.ward,
      complaint.department_name,
      complaint.severity,
      complaint.submitted_at,
      complaint.status,
      complaint.resolved_at ?? '',
    ])
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'constituency-pulse-complaint-analysis.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Complaint Analysis"
        description="Analyze public grievances, monitor unresolved complaints and identify recurring problems across constituencies."
        eyebrow={
          <>
            <Badge tone="outline">Intelligence</Badge>
            <Badge tone="accent">Core module · Stage 2</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportCsv}>
              Export report
            </Button>
            <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runComplaintAgent} disabled={agentRunning}>
              {agentRunning ? 'Running...' : 'Run Complaint Agent'}
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <ClipboardList size={11} className="text-accent" />
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <ClipboardList size={11} className="text-ink-faint" />
              Period: {range.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <ClipboardList size={11} className="text-ink-faint" />
              {formatNumber(filteredComplaints.length)} complaints
            </span>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Complaints" value={formatNumber(totalComplaints)} icon={<ClipboardList size={16} />} tone="accent" tooltip="Distinct complaint records in scope." footnote="Synthetic complaint records." />
        <KpiCard label="Pending Complaints" value={formatNumber(pendingComplaints)} icon={<AlertTriangle size={16} />} tone="warning" tooltip="Complaints not resolved or closed." footnote="Submitted, review, assigned or in progress." />
        <KpiCard label="Resolved Complaints" value={formatNumber(resolvedComplaints)} icon={<ClipboardList size={16} />} tone="success" tooltip="Complaints marked resolved or closed." footnote="Terminal resolved states." />
        <KpiCard label="Critical Complaints" value={formatNumber(criticalComplaints)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Complaints with critical severity." footnote="Configured urgency criteria." />
        <KpiCard label="Average Resolution Time" value={avgResolution === null ? '—' : `${avgResolution} days`} icon={<ClipboardList size={16} />} tone="info" tooltip="Average days for resolved complaints." footnote="Unresolved records excluded." />
        <KpiCard label="Resolution Rate" value={`${resolutionRate}%`} icon={<ClipboardList size={16} />} tone="success" tooltip="Resolved complaints divided by eligible complaints." footnote="Rejected records excluded from eligibility." />
      </div>

      <Card>
        <CardHeader title="Complaint Management Table" subtitle="Searchable complaint records with filters." />
        <CardBody className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-7">
            <div className="relative md:col-span-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search complaint ID, title or description"
                className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <Select value={categoryFilter} onChange={setCategoryFilter} options={[{ value: 'all', label: 'All categories' }, ...Array.from(new Set(scopedComplaints.map((complaint) => complaint.issue_category))).map((category) => ({ value: category, label: category }))]} size="sm" />
            <Select value={departmentFilter} onChange={setDepartmentFilter} options={[{ value: 'all', label: 'All departments' }, ...departmentList().map((department) => ({ value: department.department_id, label: department.department_name }))]} size="sm" />
            <Select value={statusFilter} onChange={setStatusFilter} options={[{ value: 'all', label: 'All statuses' }, ...['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Rejected'].map((status) => ({ value: status, label: status }))]} size="sm" />
            <Select value={severityFilter} onChange={setSeverityFilter} options={[{ value: 'all', label: 'All severities' }, ...['low', 'medium', 'high', 'critical'].map((severity) => ({ value: severity, label: severity }))]} size="sm" />
            <Select value={geographicFilter} onChange={setGeographicFilter} options={[{ value: 'all', label: 'All wards' }, ...Array.from(new Set(scopedComplaints.map((complaint) => complaint.ward))).map((ward) => ({ value: ward, label: ward }))]} size="sm" />
            <Select value={sort} onChange={(value) => setSort(value as 'newest' | 'oldest' | 'severity' | 'resolution')} options={[{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'severity', label: 'Highest severity' }, { value: 'resolution', label: 'Resolved first' }]} size="sm" />
          </div>
          {pagedComplaints.length === 0 ? (
            <EmptyState title="No complaints found" description="Adjust the filters or date range to see complaint records." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Complaint ID</th>
                    <th className="px-3 py-2">Title</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Constituency</th>
                    <th className="px-3 py-2">Locality</th>
                    <th className="px-3 py-2">Department</th>
                    <th className="px-3 py-2">Severity</th>
                    <th className="px-3 py-2">Submitted</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Resolved</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {pagedComplaints.map((complaint) => (
                    <tr key={complaint.complaint_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{complaint.complaint_id}</td>
                      <td className="px-3 py-2 text-ink">{complaint.complaint_title}</td>
                      <td className="px-3 py-2 text-ink-muted">{complaint.issue_category}</td>
                      <td className="px-3 py-2 text-ink-muted">{complaint.constituency_id}</td>
                      <td className="px-3 py-2 text-ink-muted">{complaint.ward}</td>
                      <td className="px-3 py-2 text-ink-muted">{complaint.department_name}</td>
                      <td className="px-3 py-2"><Badge tone={complaint.severity === 'critical' ? 'danger' : complaint.severity === 'high' ? 'warning' : 'neutral'}>{complaint.severity}</Badge></td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(complaint.submitted_at)}</td>
                      <td className="px-3 py-2"><Badge tone={complaint.status === 'Resolved' || complaint.status === 'Closed' ? 'success' : complaint.status === 'Rejected' ? 'danger' : 'info'}>{complaint.status}</Badge></td>
                      <td className="px-3 py-2 text-ink-muted">{complaint.resolved_at ? formatDateTime(complaint.resolved_at) : '—'}</td>
                      <td className="px-3 py-2">
                        <Button size="sm" variant="ghost" onClick={() => setSelectedComplaint(complaint)}>View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>Previous</Button>
              <Button size="sm" variant="secondary" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page === totalPages}>Next</Button>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Complaint Distribution by Category" subtitle="Category-level counts and resolution." />
          <CardBody className="space-y-3">
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryAnalysis} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={55} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Total</th>
                    <th className="px-3 py-2">Unique</th>
                    <th className="px-3 py-2">Pending</th>
                    <th className="px-3 py-2">Resolved</th>
                    <th className="px-3 py-2">Avg severity</th>
                    <th className="px-3 py-2">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryAnalysis.map((row) => (
                    <tr key={row.category} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-medium text-ink">{row.category}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.total)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.unique)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.pending)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.resolved)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.averageSeverity}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{row.percentage.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Complaint Resolution Status" subtitle="Current status distribution." />
          <CardBody>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusDistribution.map((item) => ({ name: item.status, value: item.count }))} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
                      {statusDistribution.map((item) => (
                        <Cell key={item.status} fill={STATUS_COLORS[item.status] ?? '#64748B'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {statusDistribution.map((item) => (
                  <div key={item.status} className="flex items-center justify-between rounded-md border border-line bg-[#FBFCFE] px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-2 text-ink">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.status] }} />
                      {item.status}
                    </span>
                    <span className="font-semibold tabular-nums text-ink">{formatNumber(item.count)} ({item.percentage.toFixed(0)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <CitizenIntakePanel />

      <Card>
        <CardHeader title="Department Performance" subtitle="Workload and resolution performance shown separately." />
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">Department</th>
                  <th className="px-3 py-2">Total assigned</th>
                  <th className="px-3 py-2">Pending</th>
                  <th className="px-3 py-2">Resolved</th>
                  <th className="px-3 py-2">Resolution rate</th>
                  <th className="px-3 py-2">Avg resolution time</th>
                  <th className="px-3 py-2">Overdue</th>
                </tr>
              </thead>
              <tbody>
                {departmentPerformance.map((row) => (
                  <tr key={row.department_id} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 font-medium text-ink">{row.department_name}</td>
                    <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(row.total)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.pending)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.resolved)}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{row.resolutionRate}%</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{row.avgResolutionTime === null ? '—' : `${row.avgResolutionTime} days`}</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.overdue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Resolution Performance" subtitle="Resolution time statistics and trends." />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Average</p>
                <p className="mt-1 text-sm font-semibold text-ink">{resolutionStats.average === null ? '—' : `${resolutionStats.average} days`}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Median</p>
                <p className="mt-1 text-sm font-semibold text-ink">{resolutionStats.median === null ? '—' : `${resolutionStats.median} days`}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Fastest</p>
                <p className="mt-1 text-sm font-semibold text-ink">{resolutionStats.fastest === null ? '—' : `${resolutionStats.fastest} days`}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Longest</p>
                <p className="mt-1 text-sm font-semibold text-ink">{resolutionStats.longest === null ? '—' : `${resolutionStats.longest} days`}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Within target</p>
                <p className="mt-1 text-sm font-semibold text-ink">{formatNumber(resolutionStats.withinTarget)}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Overdue unresolved</p>
                <p className="mt-1 text-sm font-semibold text-ink">{formatNumber(resolutionStats.overdue)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-muted">Resolution trend</span>
              <Select value={resolutionGranularity} onChange={(value) => setResolutionGranularity(value as 'daily' | 'weekly' | 'monthly')} options={[{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }]} size="sm" />
            </div>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resolutionTrend} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="resolved" fill="#1F9D63" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Overdue Complaint Detection" subtitle="Complaints exceeding configured service targets." />
          <CardBody>
            {overdueList.length === 0 ? (
              <EmptyState title="No overdue complaints" description="No pending complaint exceeds its configured target." />
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Complaint ID</th>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Location</th>
                      <th className="px-3 py-2">Department</th>
                      <th className="px-3 py-2">Submitted</th>
                      <th className="px-3 py-2">Days outstanding</th>
                      <th className="px-3 py-2">Severity</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Target</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueList.map((complaint) => (
                      <tr key={complaint.complaint_id} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{complaint.complaint_id}</td>
                        <td className="px-3 py-2 text-ink-muted">{complaint.issue_category}</td>
                        <td className="px-3 py-2 text-ink-muted">{complaint.ward}</td>
                        <td className="px-3 py-2 text-ink-muted">{complaint.department_name}</td>
                        <td className="px-3 py-2 text-ink-muted">{formatDateTime(complaint.submitted_at)}</td>
                        <td className="px-3 py-2 tabular-nums text-ink">{diffDays(complaint.submitted_at.slice(0, 10), range.endKey)}</td>
                        <td className="px-3 py-2 text-ink-muted">{complaint.severity}</td>
                        <td className="px-3 py-2 text-ink-muted">{complaint.status}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{complaint.service_target_days} days</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Duplicate and Related Complaints" subtitle="Candidate groups for review. Original records remain unchanged." />
        <CardBody>
          {duplicates.length === 0 ? (
            <EmptyState title="No duplicate candidates" description="No complaint pairs exceed the similarity threshold." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Primary</th>
                    <th className="px-3 py-2">Candidate</th>
                    <th className="px-3 py-2">Similarity</th>
                    <th className="px-3 py-2">Distance</th>
                    <th className="px-3 py-2">Location comparison</th>
                    <th className="px-3 py-2">Reason</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {duplicates.slice(0, 15).map((candidate) => (
                    <tr key={`${candidate.primary_complaint_id}-${candidate.candidate_complaint_id}`} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{candidate.primary_complaint_id}</td>
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{candidate.candidate_complaint_id}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{Math.round(candidate.similarity_score * 100)}%</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{candidate.geographic_distance} km</td>
                      <td className="px-3 py-2 text-ink-muted">{candidate.location_comparison}</td>
                      <td className="px-3 py-2 text-ink-muted">{candidate.detection_reason}</td>
                      <td className="px-3 py-2">
                        <Button size="sm" variant="ghost" onClick={() => setDuplicateCandidate(candidate)}>Review</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Geographic Complaint Intelligence" subtitle="Complaint locations and density." />
          <CardBody>
            <HotspotMap points={mapPoints} selectedCategory={null} />
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-xs font-semibold text-ink">Top affected wards</p>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {topWards.map(([ward, count]) => (
                    <li key={ward} className="flex items-center justify-between gap-3">
                      <span>{ward}</span>
                      <span className="tabular-nums text-ink">{formatNumber(count)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-xs font-semibold text-ink">Complaint categories by location</p>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {categoryAnalysis.slice(0, 5).map((row) => (
                    <li key={row.category} className="flex items-center justify-between gap-3">
                      <span>{row.category}</span>
                      <span className="tabular-nums text-ink">{formatNumber(row.total)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Complaint Trend Analysis" subtitle="Incoming, resolved, pending and critical complaints." />
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-muted">Granularity</span>
              <Select value={trendGranularity} onChange={(value) => setTrendGranularity(value as 'daily' | 'weekly' | 'monthly')} options={[{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }]} size="sm" />
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="incoming" stroke="#3B82F6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="resolved" stroke="#1F9D63" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="pending" stroke="#C99A2E" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="critical" stroke="#B23C39" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Complaint-to-Issue Intelligence" subtitle="Suggested associations between complaints and issue clusters." />
        <CardBody>
          {issueLinks.length === 0 ? (
            <EmptyState title="No issue associations" description="No complaints in scope have related issue clusters." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Issue ID</th>
                    <th className="px-3 py-2">Issue title</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Constituency</th>
                    <th className="px-3 py-2">Severity</th>
                    <th className="px-3 py-2">Issue status</th>
                    <th className="px-3 py-2">Related complaints</th>
                  </tr>
                </thead>
                <tbody>
                  {issueLinks.map((link) => (
                    <tr key={link.issue_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{link.issue_id}</td>
                      <td className="px-3 py-2 text-ink">{link.issue_title}</td>
                      <td className="px-3 py-2 text-ink-muted">{link.issue_category}</td>
                      <td className="px-3 py-2 text-ink-muted">{link.constituency_id}</td>
                      <td className="px-3 py-2 text-ink-muted">{link.severity}</td>
                      <td className="px-3 py-2 text-ink-muted">{link.status}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(link.complaint_count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Complaint Analysis Agent Integration" subtitle="Reuse the existing Complaint Analysis Agent." />
        <CardBody className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm text-ink-muted">
              The agent analyzes the current synthetic complaint dataset for the selected constituency and period.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runComplaintAgent} disabled={agentRunning}>
                {agentRunning ? 'Running...' : 'Run Complaint Agent'}
              </Button>
              <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => setExecutions((previous) => previous)}>
                Refresh history
              </Button>
            </div>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
              <p className="font-semibold text-ink">Recent executions</p>
              {complaintExecutions.length === 0 ? (
                <p className="mt-2">No Complaint Analysis Agent executions recorded yet.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {complaintExecutions.slice(0, 5).map((execution) => (
                    <li key={execution.execution_id} className="flex items-center justify-between gap-3">
                      <span className="font-mono text-2xs text-ink">{execution.execution_id}</span>
                      <span>{formatDateTime(execution.completed_at)}</span>
                      <span>{formatNumber(execution.records_processed)} records</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Generated insights</p>
            {complaintInsights.length === 0 ? (
              <EmptyState title="No agent insights" description="Run the Complaint Analysis Agent to generate insights." />
            ) : (
              complaintInsights.slice(0, 5).map((insight) => (
                <div key={insight.insight_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <p className="text-sm font-semibold text-ink">{insight.headline}</p>
                  <p className="mt-1 text-xs text-ink-muted">{insight.description}</p>
                  <p className="mt-1 text-2xs text-ink-faint">{insight.insight_id} · {formatDateTime(insight.generated_at)}</p>
                </div>
              ))
            )}
          </div>
        </CardBody>
      </Card>

      <Modal open={Boolean(selectedComplaint)} onClose={() => setSelectedComplaint(null)} title="Complaint detail" description={selectedComplaint?.complaint_id} width="max-w-4xl" footer={<Button size="sm" onClick={() => setSelectedComplaint(null)}>Close</Button>}>
        {selectedComplaint && (
          <div className="space-y-4">
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
              <p className="text-lg font-semibold text-ink">{selectedComplaint.complaint_title}</p>
              <p className="mt-2 text-sm text-ink-muted">{selectedComplaint.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Complaint ID</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.complaint_id}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Category</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.issue_category}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Constituency</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.constituency_id}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Ward</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.ward}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Latitude</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.latitude.toFixed(4)}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Longitude</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.longitude.toFixed(4)}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Department</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.department_name}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Severity</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.severity}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Submitted</p><p className="mt-1 font-semibold text-ink">{formatDateTime(selectedComplaint.submitted_at)}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Resolved</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.resolved_at ? formatDateTime(selectedComplaint.resolved_at) : 'Not resolved'}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Current status</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.status}</p></div>
              <div className="rounded-md border border-line p-3"><p className="text-2xs text-ink-muted">Related issue</p><p className="mt-1 font-semibold text-ink">{selectedComplaint.related_issue_id ?? 'No suggested match'}</p></div>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Status history</p>
              <ul className="mt-2 space-y-2">
                {selectedComplaint.status_history.map((entry) => (
                  <li key={entry.history_id} className="rounded-md border border-line bg-[#FBFCFE] p-2 text-xs">
                    <p className="font-semibold text-ink">{entry.new_status}</p>
                    <p className="text-ink-muted">{entry.change_reason}</p>
                    <p className="text-2xs text-ink-faint">{formatDateTime(entry.changed_at)}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Duplicate candidates</p>
              <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                {duplicates.filter((candidate) => candidate.primary_complaint_id === selectedComplaint.complaint_id || candidate.candidate_complaint_id === selectedComplaint.complaint_id).map((candidate) => (
                  <li key={`${candidate.primary_complaint_id}-${candidate.candidate_complaint_id}`}>
                    {candidate.primary_complaint_id} ↔ {candidate.candidate_complaint_id} ({Math.round(candidate.similarity_score * 100)}%)
                  </li>
                ))}
                {duplicates.filter((candidate) => candidate.primary_complaint_id === selectedComplaint.complaint_id || candidate.candidate_complaint_id === selectedComplaint.complaint_id).length === 0 && <li>No duplicate candidates.</li>}
              </ul>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-xs font-semibold text-ink">Simulated interactions</p>
              <p className="mt-1 text-xs text-ink-muted">These actions update frontend state only and do not submit information to real government systems.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => {
                  updateInteraction(selectedComplaint.complaint_id, { status: 'Under Review' }, {
                    history_id: `${selectedComplaint.complaint_id}-H${Date.now()}`,
                    complaint_id: selectedComplaint.complaint_id,
                    previous_status: selectedComplaint.status,
                    new_status: 'Under Review',
                    changed_at: new Date().toISOString(),
                    change_reason: 'Marked for investigation in the prototype.',
                  })
                  setSelectedComplaint({ ...selectedComplaint, status: 'Under Review' })
                }}>
                  Mark for investigation
                </Button>
                <Button size="sm" variant="secondary" onClick={() => {
                  updateInteraction(selectedComplaint.complaint_id, { status: 'Resolved', department_id: selectedComplaint.department_id, severity: selectedComplaint.severity }, {
                    history_id: `${selectedComplaint.complaint_id}-H${Date.now()}`,
                    complaint_id: selectedComplaint.complaint_id,
                    previous_status: selectedComplaint.status,
                    new_status: 'Resolved',
                    changed_at: new Date().toISOString(),
                    change_reason: 'Status changed in the demonstration interface.',
                  }, 'Resolved in prototype.')
                  setSelectedComplaint({ ...selectedComplaint, status: 'Resolved', resolved_at: new Date().toISOString() })
                }}>
                  Mark resolved
                </Button>
                <Button size="sm" variant="secondary" onClick={() => {
                  updateInteraction(selectedComplaint.complaint_id, { department_id: 'DEPT-MUNI' }, undefined, 'Assigned to Municipal Services in prototype.')
                  setSelectedComplaint({ ...selectedComplaint, department_id: 'DEPT-MUNI', department_name: 'Municipal Services' })
                }}>
                  Assign department
                </Button>
              </div>
              <div className="mt-3">
                <p className="text-2xs text-ink-muted">Internal notes</p>
                <ul className="mt-1 space-y-1 text-xs text-ink-muted">
                  {(interactions[selectedComplaint.complaint_id]?.notes ?? []).map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                  {(interactions[selectedComplaint.complaint_id]?.notes ?? []).length === 0 && <li>No notes added.</li>}
                </ul>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(duplicateCandidate)} onClose={() => setDuplicateCandidate(null)} title="Duplicate review" description="Candidate complaint pair" width="max-w-3xl" footer={<Button size="sm" onClick={() => setDuplicateCandidate(null)}>Close</Button>}>
        {duplicateCandidate && (
          <div className="space-y-3 text-xs">
            <div className="rounded-md border border-line p-3">
              <p className="font-semibold text-ink">{duplicateCandidate.primary_complaint_id}</p>
              <p className="mt-1 text-ink-muted">{duplicateCandidate.primary_text}</p>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="font-semibold text-ink">{duplicateCandidate.candidate_complaint_id}</p>
              <p className="mt-1 text-ink-muted">{duplicateCandidate.candidate_text}</p>
            </div>
            <p className="text-ink-muted">Similarity: {Math.round(duplicateCandidate.similarity_score * 100)}%</p>
            <p className="text-ink-muted">Distance: {duplicateCandidate.geographic_distance} km</p>
            <p className="text-ink-muted">{duplicateCandidate.detection_reason}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}