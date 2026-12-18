import { useMemo, useState } from 'react'
import { Download, FileText, Play, Printer, Search, Trash2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { constituencies } from '@/data/constituencies'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import {
  downloadPdf,
  generateBriefing,
  generateReportContent,
  REPORT_SECTIONS,
  REPORT_TEMPLATES,
  type Report,
  type ReportSectionConfig,
  type ScheduledReport,
} from '@/utils/reportsInsights'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { formatDateTime, formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'

type Tab = 'overview' | 'generate' | 'preview' | 'library' | 'briefings' | 'scheduled' | 'compare'

export default function ReportsInsights() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const [tab, setTab] = useState<Tab>('overview')
  const [reports, setReports] = useLocalStorage<Report[]>('cp.reports', [])
  const [schedules, setSchedules] = useLocalStorage<ScheduledReport[]>('cp.reportSchedules', [])
  const [previewReport, setPreviewReport] = useState<Report | null>(null)

  const [title, setTitle] = useState('Constituency Intelligence Report')
  const [description, setDescription] = useState('Generated from synthetic constituency data.')
  const [reportType, setReportType] = useState(REPORT_TEMPLATES[0].template_id)
  const [createdBy, setCreatedBy] = useState('Analyst')
  const [constituencyId, setConstituencyId] = useState(selectedConstituencyId)
  const [reportingPeriod, setReportingPeriod] = useState(range.label)
  const [outputFormat, setOutputFormat] = useState<'PDF' | 'CSV' | 'Printable'>('PDF')
  const [sections, setSections] = useState<ReportSectionConfig[]>(REPORT_SECTIONS.map((section) => ({ id: section.id, title: section.title, enabled: true })))
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['total_reports', 'unique_issues'])

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState<'newest' | 'oldest' | 'title'>('newest')

  const [briefingFrequency, setBriefingFrequency] = useState('Weekly')
  const [briefing, setBriefing] = useState('')

  const [scheduleTemplate, setScheduleTemplate] = useState(REPORT_TEMPLATES[0].template_id)
  const [scheduleConstituency, setScheduleConstituency] = useState(selectedConstituencyId)
  const [scheduleFrequency, setScheduleFrequency] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly')
  const [scheduleTime, setScheduleTime] = useState('09:00')
  const [scheduleEnabled, setScheduleEnabled] = useState(true)

  const [compareA, setCompareA] = useState('')
  const [compareB, setCompareB] = useState('')

  const template = REPORT_TEMPLATES.find((item) => item.template_id === reportType) ?? REPORT_TEMPLATES[0]

  const applyTemplate = (templateId: string) => {
    const selected = REPORT_TEMPLATES.find((item) => item.template_id === templateId)
    if (!selected) return
    setReportType(templateId)
    setSections(REPORT_SECTIONS.map((section) => ({ id: section.id, title: section.title, enabled: selected.default_sections.includes(section.id) })))
    setSelectedMetrics(selected.default_metrics)
  }

  const generateReport = () => {
    const selectedSections = sections.filter((section) => section.enabled).map((section) => section.id)
    const content = generateReportContent(constituencyId, range)
    const report: Report = {
      report_id: `REP-${Date.now()}`,
      title,
      description,
      report_type: template.report_type,
      constituency_id: constituencyId,
      district: constituencies.find((item) => item.constituency_id === constituencyId)?.district ?? '',
      state: constituencies.find((item) => item.constituency_id === constituencyId)?.state ?? '',
      reporting_period: reportingPeriod,
      selected_sections: selectedSections,
      selected_metrics: selectedMetrics,
      created_at: new Date().toISOString(),
      created_by: createdBy,
      status: 'Completed',
      output_format: outputFormat,
      content,
    }
    setReports((previous) => [report, ...previous])
    setPreviewReport(report)
    setTab('preview')
  }

  const moveSection = (index: number, direction: -1 | 1) => {
    setSections((previous) => {
      const next = [...previous]
      const target = index + direction
      if (target < 0 || target >= next.length) return previous
      const item = next[index]
      next[index] = next[target]
      next[target] = item
      return next
    })
  }

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = reports.filter((report) => {
      if (query && !report.title.toLowerCase().includes(query)) return false
      if (typeFilter !== 'all' && report.report_type !== typeFilter) return false
      if (statusFilter !== 'all' && report.status !== statusFilter) return false
      return true
    })
    const sorted = filtered.slice().sort((a, b) => {
      if (sort === 'oldest') return a.created_at.localeCompare(b.created_at)
      if (sort === 'title') return a.title.localeCompare(b.title)
      return b.created_at.localeCompare(a.created_at)
    })
    return sorted
  }, [reports, search, typeFilter, statusFilter, sort])

  const reportA = reports.find((report) => report.report_id === compareA)
  const reportB = reports.find((report) => report.report_id === compareB)

  const archiveReport = (id: string) => setReports((previous) => previous.map((report) => (report.report_id === id ? { ...report, status: 'Archived' } : report)))
  const deleteReport = (id: string) => setReports((previous) => previous.filter((report) => report.report_id !== id))
  const duplicateReport = (report: Report) => {
    const copy: Report = { ...report, report_id: `REP-${Date.now()}`, title: `${report.title} (Copy)`, created_at: new Date().toISOString(), status: 'Draft' }
    setReports((previous) => [copy, ...previous])
  }

  const exportCsv = (report: Report) => {
    const header = ['record_id', 'module', 'category', 'geographic', 'timestamp']
    const rows = report.content.supportingRecords.map((record) => [record.record_id, record.module, record.category, record.geographic, record.timestamp])
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${report.report_id}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const printReport = (report: Report) => {
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`<html><head><title>${report.title}</title></head><body><h1>${report.title}</h1><p>${report.content.executiveSummary}</p></body></html>`)
    win.document.close()
    win.print()
  }

  const runBriefing = () => {
    setBriefing(generateBriefing(constituencyId, range, briefingFrequency))
  }

  const addSchedule = () => {
    const schedule: ScheduledReport = {
      schedule_id: `SCH-${Date.now()}`,
      report_template_id: scheduleTemplate,
      constituency_id: scheduleConstituency,
      frequency: scheduleFrequency,
      preferred_time: scheduleTime,
      enabled: scheduleEnabled,
      created_at: new Date().toISOString(),
    }
    setSchedules((previous) => [schedule, ...previous])
  }

  const kpiReportsThisMonth = reports.filter((report) => report.created_at.slice(0, 7) === new Date().toISOString().slice(0, 7)).length
  const savedCount = reports.filter((report) => report.status !== 'Archived').length
  const latestReport = reports[0]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Insights"
        description="Generate comprehensive intelligence reports, discover important findings and communicate constituency-level developments."
        eyebrow={
          <>
            <Badge tone="outline">Reports</Badge>
            <Badge tone="accent">Core module · Stage 3</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <Button variant="primary" size="sm" icon={<FileText size={14} />} onClick={() => setTab('generate')}>
            Generate New Report
          </Button>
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

      <div className="flex flex-wrap gap-2">
        {(['overview', 'generate', 'preview', 'library', 'briefings', 'scheduled', 'compare'] as Tab[]).map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item)}>
            {item.replace('_', ' ')}
          </Button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <KpiCard label="Total Reports Generated" value={formatNumber(reports.length)} icon={<FileText size={16} />} tone="accent" tooltip="All generated reports." footnote="Frontend persistence." />
            <KpiCard label="Reports This Month" value={formatNumber(kpiReportsThisMonth)} icon={<FileText size={16} />} tone="info" tooltip="Reports created this month." footnote="Synthetic dates." />
            <KpiCard label="Saved Reports" value={formatNumber(savedCount)} icon={<FileText size={16} />} tone="success" tooltip="Non-archived reports." footnote="Stored locally." />
            <KpiCard label="Available Templates" value={formatNumber(REPORT_TEMPLATES.length)} icon={<FileText size={16} />} tone="warning" tooltip="Predefined templates." footnote="Configurable." />
            <KpiCard label="Latest Report Generated" value={latestReport ? formatDateTime(latestReport.created_at) : 'None'} icon={<FileText size={16} />} tone="info" tooltip="Most recent report." footnote="Local state." />
            <KpiCard label="Reports Pending Review" value={formatNumber(reports.filter((report) => report.status === 'Draft' || report.status === 'Generating').length)} icon={<FileText size={16} />} tone="danger" tooltip="Draft or generating reports." footnote="Frontend status." />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader title="Recent reports" subtitle="Latest generated reports." />
              <CardBody>
                {reports.length === 0 ? <EmptyState title="No reports" description="Generate a report to see it here." /> : (
                  <div className="space-y-2">
                    {reports.slice(0, 5).map((report) => (
                      <button key={report.report_id} type="button" onClick={() => { setPreviewReport(report); setTab('preview') }} className="block w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4]">
                        <p className="text-sm font-semibold text-ink">{report.title}</p>
                        <p className="mt-1 text-2xs text-ink-muted">{report.report_type} · {report.constituency_id} · {formatDateTime(report.created_at)}</p>
                      </button>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Report templates" subtitle="Predefined report structures." />
              <CardBody>
                <div className="space-y-2">
                  {REPORT_TEMPLATES.map((item) => (
                    <div key={item.template_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                      <p className="text-sm font-semibold text-ink">{item.template_name}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{item.description}</p>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        </>
      )}

      {tab === 'generate' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader title="Report configuration" subtitle="Configure a new report." />
            <CardBody className="space-y-3">
              <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Report title" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Report description" className="min-h-[70px] w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
              <Select value={reportType} onChange={applyTemplate} options={REPORT_TEMPLATES.map((item) => ({ value: item.template_id, label: item.template_name }))} size="sm" />
              <Select value={constituencyId} onChange={setConstituencyId} options={constituencies.map((item) => ({ value: item.constituency_id, label: item.constituency_name }))} size="sm" />
              <input value={reportingPeriod} onChange={(event) => setReportingPeriod(event.target.value)} placeholder="Reporting period" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
              <input value={createdBy} onChange={(event) => setCreatedBy(event.target.value)} placeholder="Prepared by" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
              <Select value={outputFormat} onChange={(value) => setOutputFormat(value as 'PDF' | 'CSV' | 'Printable')} options={[{ value: 'PDF', label: 'PDF' }, { value: 'CSV', label: 'CSV' }, { value: 'Printable', label: 'Printable' }]} size="sm" />
              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">Sections</p>
                {sections.map((section, index) => (
                  <div key={section.id} className="flex items-center justify-between gap-2 rounded-md border border-line bg-[#FBFCFE] px-3 py-2 text-xs">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={section.enabled} onChange={(event) => setSections((previous) => previous.map((item) => (item.id === section.id ? { ...item, enabled: event.target.checked } : item)))} />
                      {section.title}
                    </label>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => moveSection(index, -1)}>Up</Button>
                      <Button size="sm" variant="ghost" onClick={() => moveSection(index, 1)}>Down</Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={generateReport}>
                Generate report
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Template preview" subtitle="Selected template details." />
            <CardBody className="space-y-3">
              <p className="text-sm font-semibold text-ink">{template.template_name}</p>
              <p className="text-xs text-ink-muted">{template.description}</p>
              <p className="text-xs text-ink-muted">Default sections: {template.default_sections.join(', ')}</p>
              <p className="text-xs text-ink-muted">Default metrics: {template.default_metrics.join(', ')}</p>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'preview' && (
        <Card>
          <CardHeader title="Report preview" subtitle={previewReport ? previewReport.title : 'No report selected'} action={
            previewReport ? (
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" icon={<Download size={14} />} onClick={() => exportCsv(previewReport)}>CSV</Button>
                <Button size="sm" variant="secondary" icon={<FileText size={14} />} onClick={() => downloadPdf(previewReport)}>PDF</Button>
                <Button size="sm" variant="secondary" icon={<Printer size={14} />} onClick={() => printReport(previewReport)}>Print</Button>
              </div>
            ) : null
          } />
          <CardBody>
            {!previewReport ? (
              <EmptyState title="No preview" description="Generate or select a report." />
            ) : (
              <div className="space-y-4 rounded-md border border-line bg-white p-6">
                <h1 className="text-2xl font-semibold text-ink">{previewReport.title}</h1>
                <p className="text-sm text-ink-muted">{previewReport.description}</p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <p><span className="font-medium text-ink">Constituency:</span> {previewReport.constituency_id}</p>
                  <p><span className="font-medium text-ink">Period:</span> {previewReport.reporting_period}</p>
                  <p><span className="font-medium text-ink">Created:</span> {formatDateTime(previewReport.created_at)}</p>
                  <p><span className="font-medium text-ink">Prepared by:</span> {previewReport.created_by}</p>
                </div>
                {previewReport.selected_sections.includes('executive_summary') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">Executive summary</h2>
                    <p className="mt-2 text-sm text-ink-muted">{previewReport.content.executiveSummary}</p>
                  </section>
                )}
                {previewReport.selected_sections.includes('kpi_overview') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">KPI overview</h2>
                    <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {previewReport.content.kpis.map((kpi) => (
                        <div key={kpi.label} className="rounded-md border border-line p-3">
                          <p className="text-2xs text-ink-muted">{kpi.label}</p>
                          <p className="mt-1 text-sm font-semibold text-ink">{kpi.value}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {previewReport.selected_sections.includes('issue_breakdown') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">Issue breakdown</h2>
                    <table className="mt-2 min-w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                          <th className="px-3 py-2">Category</th>
                          <th className="px-3 py-2">Records</th>
                          <th className="px-3 py-2">Unique clusters</th>
                          <th className="px-3 py-2">Severity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewReport.content.issueBreakdown.map((row) => (
                          <tr key={row.category} className="border-b border-line last:border-0">
                            <td className="px-3 py-2 text-ink">{row.category}</td>
                            <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.records)}</td>
                            <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.uniqueIssues)}</td>
                            <td className="px-3 py-2 text-ink-muted">{row.severity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                )}
                {previewReport.selected_sections.includes('geographic') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">Geographic analysis</h2>
                    <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                      {previewReport.content.geographic.map((row) => <li key={row.ward}>{row.ward}: {formatNumber(row.records)} records</li>)}
                    </ul>
                  </section>
                )}
                {previewReport.selected_sections.includes('recommendations') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">Recommendations</h2>
                    <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                      {previewReport.content.recommendations.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </section>
                )}
                {previewReport.selected_sections.includes('methodology') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">Methodology</h2>
                    <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                      {previewReport.content.methodology.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </section>
                )}
                {previewReport.selected_sections.includes('data_quality') && (
                  <section>
                    <h2 className="text-lg font-semibold text-ink">Data quality notes</h2>
                    <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                      {previewReport.content.dataQuality.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </section>
                )}
                <p className="border-t border-line pt-3 text-2xs text-ink-faint">Synthetic data disclaimer: all values are derived from synthetic demonstration data.</p>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {tab === 'library' && (
        <Card>
          <CardHeader title="Report library" subtitle="Manage generated reports." />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
              <div className="relative md:col-span-2">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search report title" className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent" />
              </div>
              <Select value={typeFilter} onChange={setTypeFilter} options={[{ value: 'all', label: 'All types' }, ...Array.from(new Set(reports.map((report) => report.report_type))).map((type) => ({ value: type, label: type }))]} size="sm" />
              <Select value={statusFilter} onChange={setStatusFilter} options={[{ value: 'all', label: 'All statuses' }, ...['Draft', 'Generating', 'Completed', 'Failed', 'Archived'].map((status) => ({ value: status, label: status }))]} size="sm" />
              <Select value={sort} onChange={(value) => setSort(value as 'newest' | 'oldest' | 'title')} options={[{ value: 'newest', label: 'Newest' }, { value: 'oldest', label: 'Oldest' }, { value: 'title', label: 'Title' }]} size="sm" />
            </div>
            {filteredReports.length === 0 ? (
              <EmptyState title="No reports" description="Generate a report to populate the library." />
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Report ID</th>
                      <th className="px-3 py-2">Title</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Constituency</th>
                      <th className="px-3 py-2">Period</th>
                      <th className="px-3 py-2">Created</th>
                      <th className="px-3 py-2">Created by</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map((report) => (
                      <tr key={report.report_id} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{report.report_id}</td>
                        <td className="px-3 py-2 text-ink">{report.title}</td>
                        <td className="px-3 py-2 text-ink-muted">{report.report_type}</td>
                        <td className="px-3 py-2 text-ink-muted">{report.constituency_id}</td>
                        <td className="px-3 py-2 text-ink-muted">{report.reporting_period}</td>
                        <td className="px-3 py-2 text-ink-muted">{formatDateTime(report.created_at)}</td>
                        <td className="px-3 py-2 text-ink-muted">{report.created_by}</td>
                        <td className="px-3 py-2 text-ink-muted">{report.status}</td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            <Button size="sm" variant="ghost" onClick={() => { setPreviewReport(report); setTab('preview') }}>Open</Button>
                            <Button size="sm" variant="ghost" onClick={() => duplicateReport(report)}>Duplicate</Button>
                            <Button size="sm" variant="ghost" onClick={() => exportCsv(report)}>Export</Button>
                            <Button size="sm" variant="ghost" onClick={() => archiveReport(report.report_id)}>Archive</Button>
                            <Button size="sm" variant="ghost" onClick={() => deleteReport(report.report_id)}><Trash2 size={12} /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {tab === 'briefings' && (
        <Card>
          <CardHeader title="Intelligence briefings" subtitle="Deterministic rule-based briefings." />
          <CardBody className="space-y-3">
            <div className="flex gap-2">
              <Select value={briefingFrequency} onChange={setBriefingFrequency} options={[{ value: 'Daily', label: 'Daily' }, { value: 'Weekly', label: 'Weekly' }, { value: 'Monthly', label: 'Monthly' }]} size="sm" />
              <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runBriefing}>Generate briefing</Button>
            </div>
            <pre className="whitespace-pre-wrap rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">{briefing || 'No briefing generated yet.'}</pre>
          </CardBody>
        </Card>
      )}

      {tab === 'scheduled' && (
        <Card>
          <CardHeader title="Scheduled reports" subtitle="Frontend configuration only. No background delivery is performed." />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
              <Select value={scheduleTemplate} onChange={setScheduleTemplate} options={REPORT_TEMPLATES.map((item) => ({ value: item.template_id, label: item.template_name }))} size="sm" />
              <Select value={scheduleConstituency} onChange={setScheduleConstituency} options={constituencies.map((item) => ({ value: item.constituency_id, label: item.constituency_name }))} size="sm" />
              <Select value={scheduleFrequency} onChange={(value) => setScheduleFrequency(value as 'Daily' | 'Weekly' | 'Monthly')} options={[{ value: 'Daily', label: 'Daily' }, { value: 'Weekly', label: 'Weekly' }, { value: 'Monthly', label: 'Monthly' }]} size="sm" />
              <input value={scheduleTime} onChange={(event) => setScheduleTime(event.target.value)} placeholder="Preferred time" className="h-9 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
              <label className="flex items-center gap-2 text-xs text-ink-muted">
                <input type="checkbox" checked={scheduleEnabled} onChange={(event) => setScheduleEnabled(event.target.checked)} />
                Enabled
              </label>
            </div>
            <Button variant="primary" size="sm" onClick={addSchedule}>Save schedule</Button>
            <div className="space-y-2">
              {schedules.map((schedule) => (
                <div key={schedule.schedule_id} className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
                  {schedule.schedule_id} · {schedule.frequency} · {schedule.preferred_time} · {schedule.enabled ? 'Enabled' : 'Disabled'}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'compare' && (
        <Card>
          <CardHeader title="Report comparison" subtitle="Compare two generated reports." />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <Select value={compareA} onChange={setCompareA} options={[{ value: '', label: 'First report' }, ...reports.map((report) => ({ value: report.report_id, label: report.title }))]} size="sm" />
              <Select value={compareB} onChange={setCompareB} options={[{ value: '', label: 'Second report' }, ...reports.map((report) => ({ value: report.report_id, label: report.title }))]} size="sm" />
            </div>
            {reportA && reportB ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Metric</th>
                      <th className="px-3 py-2">{reportA.title}</th>
                      <th className="px-3 py-2">{reportB.title}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportA.content.kpis.map((kpi, index) => (
                      <tr key={kpi.label} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 text-ink">{kpi.label}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{kpi.value}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{reportB.content.kpis[index]?.value ?? 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="Select two reports" description="Choose two reports to compare." />
            )}
          </CardBody>
        </Card>
      )}
    </div>
  )
}