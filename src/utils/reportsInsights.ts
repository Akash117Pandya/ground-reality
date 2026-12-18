import { activityRecords } from '@/data/activity'
import { constituencies, citizenReports, issues } from '@/data'
import { rankIssues, countBySource } from '@/utils/dashboardMetrics'
import { filterTrendRecords, detectEmergingIssues } from '@/utils/trendComparative'
import { complaintsFromReports, averageResolutionDays } from '@/utils/complaintAnalysis'

export type ReportType =
  | 'executive'
  | 'constituency_performance'
  | 'issue_intelligence'
  | 'complaint_analysis'
  | 'social_listening'
  | 'news_intelligence'
  | 'geographic_intelligence'
  | 'monthly_trend'
  | 'comparative_constituency'
  | 'cross_source'

export interface ReportSectionConfig {
  id: string
  title: string
  enabled: boolean
}

export interface Report {
  report_id: string
  title: string
  description: string
  report_type: ReportType
  constituency_id: string
  district: string
  state: string
  reporting_period: string
  selected_sections: string[]
  selected_metrics: string[]
  created_at: string
  created_by: string
  status: 'Draft' | 'Generating' | 'Completed' | 'Failed' | 'Archived'
  output_format: 'PDF' | 'CSV' | 'Printable'
  content: ReportContent
}

export interface ReportTemplate {
  template_id: string
  template_name: string
  description: string
  report_type: ReportType
  default_sections: string[]
  default_metrics: string[]
}

export interface ReportContent {
  executiveSummary: string
  kpis: { label: string; value: string }[]
  issueBreakdown: { category: string; records: number; uniqueIssues: number; severity: string }[]
  topIssues: { title: string; category: string; records: number; severity: string; status: string }[]
  complaintStatus: { status: string; count: number }[]
  sourceBreakdown: { source: string; records: number; uniqueIssues: number }[]
  emerging: { title: string; changePercent: number | null; currentVolume: number }[]
  geographic: { ward: string; records: number }[]
  methodology: string[]
  dataQuality: string[]
  recommendations: string[]
  supportingRecords: { record_id: string; module: string; category: string; geographic: string; timestamp: string }[]
}

export interface ScheduledReport {
  schedule_id: string
  report_template_id: string
  constituency_id: string
  frequency: 'Daily' | 'Weekly' | 'Monthly'
  preferred_time: string
  enabled: boolean
  created_at: string
}

export const REPORT_SECTIONS: { id: string; title: string }[] = [
  { id: 'executive_summary', title: 'Executive summary' },
  { id: 'kpi_overview', title: 'KPI overview' },
  { id: 'issue_breakdown', title: 'Issue breakdown' },
  { id: 'charts', title: 'Charts' },
  { id: 'geographic', title: 'Geographic analysis' },
  { id: 'historical_trends', title: 'Historical trends' },
  { id: 'source_analysis', title: 'Source-level analysis' },
  { id: 'supporting_records', title: 'Supporting records' },
  { id: 'methodology', title: 'Methodology' },
  { id: 'data_quality', title: 'Data quality notes' },
  { id: 'recommendations', title: 'Recommendations' },
]

export const REPORT_TEMPLATES: ReportTemplate[] = [
  { template_id: 'TPL-EXEC', template_name: 'Executive Intelligence Report', description: 'Comprehensive executive summary across all sources.', report_type: 'executive', default_sections: REPORT_SECTIONS.map((section) => section.id), default_metrics: ['total_reports', 'unique_issues', 'critical_issues'] },
  { template_id: 'TPL-PERF', template_name: 'Constituency Performance Report', description: 'Constituency-level performance and issue distribution.', report_type: 'constituency_performance', default_sections: ['executive_summary', 'kpi_overview', 'issue_breakdown', 'geographic', 'methodology'], default_metrics: ['total_reports', 'unique_issues'] },
  { template_id: 'TPL-ISSUE', template_name: 'Issue Intelligence Report', description: 'Issue clusters, severity and trends.', report_type: 'issue_intelligence', default_sections: ['executive_summary', 'kpi_overview', 'issue_breakdown', 'historical_trends', 'methodology'], default_metrics: ['unique_issues', 'critical_issues'] },
  { template_id: 'TPL-COMPLAINT', template_name: 'Complaint Analysis Report', description: 'Complaint volume, status and resolution.', report_type: 'complaint_analysis', default_sections: ['executive_summary', 'kpi_overview', 'issue_breakdown', 'source_analysis', 'methodology'], default_metrics: ['pending_complaints', 'resolved_complaints'] },
  { template_id: 'TPL-SOCIAL', template_name: 'Social Listening Report', description: 'Social discussion themes and sentiment.', report_type: 'social_listening', default_sections: ['executive_summary', 'kpi_overview', 'issue_breakdown', 'source_analysis', 'methodology'], default_metrics: ['discussion_volume'] },
  { template_id: 'TPL-NEWS', template_name: 'Local News Intelligence Report', description: 'News coverage and emerging events.', report_type: 'news_intelligence', default_sections: ['executive_summary', 'kpi_overview', 'issue_breakdown', 'source_analysis', 'methodology'], default_metrics: ['news_volume'] },
  { template_id: 'TPL-GEO', template_name: 'Geographic Intelligence Report', description: 'Ward and locality concentration.', report_type: 'geographic_intelligence', default_sections: ['executive_summary', 'kpi_overview', 'geographic', 'methodology'], default_metrics: ['geographic_coverage'] },
  { template_id: 'TPL-TREND', template_name: 'Monthly Trend Report', description: 'Monthly reporting trends and anomalies.', report_type: 'monthly_trend', default_sections: ['executive_summary', 'kpi_overview', 'historical_trends', 'methodology'], default_metrics: ['reporting_growth'] },
  { template_id: 'TPL-COMP', template_name: 'Comparative Constituency Report', description: 'Comparison across constituencies.', report_type: 'comparative_constituency', default_sections: ['executive_summary', 'kpi_overview', 'issue_breakdown', 'methodology'], default_metrics: ['total_reports'] },
  { template_id: 'TPL-CROSS', template_name: 'Cross-source Intelligence Report', description: 'Complaints, news and social evidence combined.', report_type: 'cross_source', default_sections: ['executive_summary', 'kpi_overview', 'source_analysis', 'supporting_records', 'methodology'], default_metrics: ['total_reports'] },
]

export function generateReportContent(
  constituencyId: string,
  range: { startKey: string; endKey: string },
): ReportContent {
  const currentRecords = filterTrendRecords(activityRecords, constituencyId, range, null, 'all', 'all')
  const ranked = rankIssues(currentRecords)
  const counts = countBySource(currentRecords)
  const emerging = detectEmergingIssues(currentRecords)
  const reports = citizenReports.filter((report) => {
    const key = report.timestamp.slice(0, 10)
    const inConstituency = constituencyId ? report.constituency_id === constituencyId : true
    return inConstituency && key >= range.startKey && key <= range.endKey
  })
  const complaints = complaintsFromReports(reports)
  const pending = complaints.filter((complaint) => !['Resolved', 'Closed', 'Rejected'].includes(complaint.status)).length
  const resolved = complaints.filter((complaint) => complaint.status === 'Resolved' || complaint.status === 'Closed').length
  const uniqueIssues = new Set(currentRecords.map((record) => record.issue_id)).size
  const criticalIssues = new Set(currentRecords.filter((record) => issues.find((issue) => issue.issue_id === record.issue_id)?.severity === 'critical').map((record) => record.issue_id)).size

  const issueBreakdownMap = new Map<string, { records: number; unique: Set<string> }>()
  for (const record of currentRecords) {
    const row = issueBreakdownMap.get(record.issue_category) ?? { records: 0, unique: new Set() }
    row.records += 1
    row.unique.add(record.issue_id)
    issueBreakdownMap.set(record.issue_category, row)
  }
  const issueBreakdown = Array.from(issueBreakdownMap.entries()).map(([category, value]) => ({
    category,
    records: value.records,
    uniqueIssues: value.unique.size,
    severity: issues.find((issue) => issue.issue_category === category)?.severity ?? 'medium',
  })).sort((a, b) => b.records - a.records)

  const complaintStatusMap = new Map<string, number>()
  for (const complaint of complaints) complaintStatusMap.set(complaint.status, (complaintStatusMap.get(complaint.status) ?? 0) + 1)
  const complaintStatus = Array.from(complaintStatusMap.entries()).map(([status, count]) => ({ status, count }))

  const sourceBreakdown = (['complaint', 'social', 'news', 'citizen'] as const).map((source) => ({
    source: source.charAt(0).toUpperCase() + source.slice(1),
    records: counts[source],
    uniqueIssues: new Set(currentRecords.filter((record) => record.source_type === source).map((record) => record.issue_id)).size,
  }))

  const topIssues = ranked.slice(0, 8).map((issue) => ({
    title: issue.title,
    category: issue.category,
    records: issue.count,
    severity: issue.severity,
    status: issue.status,
  }))

  const geographicMap = new Map<string, number>()
  for (const record of currentRecords) geographicMap.set(record.ward, (geographicMap.get(record.ward) ?? 0) + 1)
  const geographic = Array.from(geographicMap.entries()).map(([ward, records]) => ({ ward, records })).sort((a, b) => b.records - a.records).slice(0, 8)

  const supportingRecords = currentRecords.slice(0, 12).map((record) => ({
    record_id: record.record_id,
    module: record.source_type === 'complaint' ? 'Complaint Analysis' : record.source_type === 'social' ? 'Social Listening' : record.source_type === 'news' ? 'News Intelligence' : 'Citizen Feedback',
    category: record.issue_category,
    geographic: `${record.ward}, ${constituencies.find((item) => item.constituency_id === record.constituency_id)?.constituency_name ?? record.constituency_id}`,
    timestamp: record.timestamp,
  }))

  const executiveSummary = currentRecords.length === 0
    ? 'No records match the selected filters.'
    : `${issueBreakdown[0]?.category ?? 'No category'} is the leading category with ${issueBreakdown[0]?.records ?? 0} records. The scope contains ${currentRecords.length} records across ${uniqueIssues} unique issue clusters, including ${criticalIssues} critical clusters. ${pending} complaints are pending and ${resolved} are resolved or closed.`

  const recommendations = [
    issueBreakdown[0] ? `Review the leading ${issueBreakdown[0].category} category and its supporting records.` : 'No leading category is available.',
    pending > 0 ? `Follow up on ${pending} pending complaint records.` : 'No pending complaints are recorded.',
    emerging.length > 0 ? `Investigate ${emerging.length} emerging issue clusters.` : 'No emerging issue clusters were detected.',
    geographic[0] ? `Examine geographic concentration in ${geographic[0].ward}.` : 'No geographic concentration is available.',
  ]

  return {
    executiveSummary,
    kpis: [
      { label: 'Total reports', value: String(currentRecords.length) },
      { label: 'Unique issue clusters', value: String(uniqueIssues) },
      { label: 'Critical issue clusters', value: String(criticalIssues) },
      { label: 'Pending complaints', value: String(pending) },
      { label: 'Resolved complaints', value: String(resolved) },
      { label: 'Resolution rate', value: `${complaints.length > 0 ? Math.round((resolved / complaints.length) * 100) : 0}%` },
      { label: 'Average resolution time', value: `${averageResolutionDays(complaints) ?? 0} days` },
      { label: 'Emerging issues', value: String(emerging.length) },
    ],
    issueBreakdown,
    topIssues,
    complaintStatus,
    sourceBreakdown,
    emerging: emerging.map((item) => ({ title: item.title, changePercent: item.changePercent, currentVolume: item.currentVolume })),
    geographic,
    methodology: [
      'Data sources: activity records, citizen reports, news records and issue records.',
      'Filters applied: constituency and selected reporting period.',
      'Raw records are counted separately from unique issue clusters.',
      'Complaint metrics are calculated from complaint records only.',
      'Emerging issues use a 14-day current window and a 14-day baseline.',
    ],
    dataQuality: [
      'All data is synthetic and intended for demonstration.',
      'Missing values are not treated as zero unless the source confirms zero activity.',
      'Supporting record IDs are taken from the filtered source records.',
    ],
    recommendations,
    supportingRecords,
  }
}

export function generateBriefing(constituencyId: string, range: { startKey: string; endKey: string }, frequency: string): string {
  const content = generateReportContent(constituencyId, range)
  return `${frequency} intelligence briefing\n\n${content.executiveSummary}\n\nKey findings:\n- ${content.issueBreakdown.slice(0, 3).map((item) => `${item.category}: ${item.records} records`).join('\n- ')}\n- Pending complaints: ${content.kpis.find((item) => item.label === 'Pending complaints')?.value ?? '0'}\n- Emerging issues: ${content.kpis.find((item) => item.label === 'Emerging issues')?.value ?? '0'}\n\nSuggested follow-up:\n- ${content.recommendations.join('\n- ')}`
}

export function downloadPdf(report: Report): void {
  const lines: string[] = []
  lines.push(report.title)
  lines.push(`Constituency: ${report.constituency_id || 'All'}`)
  lines.push(`Period: ${report.reporting_period}`)
  lines.push(`Created: ${report.created_at}`)
  lines.push('')
  lines.push('Executive summary')
  lines.push(report.content.executiveSummary)
  lines.push('')
  lines.push('KPIs')
  for (const kpi of report.content.kpis) lines.push(`${kpi.label}: ${kpi.value}`)
  lines.push('')
  lines.push('Issue breakdown')
  for (const row of report.content.issueBreakdown) lines.push(`${row.category}: ${row.records} records, ${row.uniqueIssues} unique clusters`)
  lines.push('')
  lines.push('Recommendations')
  for (const item of report.content.recommendations) lines.push(`- ${item}`)
  lines.push('')
  lines.push('Synthetic data disclaimer: all values are derived from synthetic demonstration data.')
  const pdf = buildPdf(lines)
  const blob = new Blob([pdf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${report.report_id}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}

function buildPdf(lines: string[]): ArrayBuffer {
  const pageLines = 45
  const pages: string[][] = []
  for (let index = 0; index < lines.length; index += pageLines) pages.push(lines.slice(index, index + pageLines))
  const objects: string[] = []
  const addObject = (value: string) => {
    objects.push(value)
    return objects.length
  }
  const fontId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
  const pageIds: number[] = []
  const contentIds: number[] = []
  for (const page of pages) {
    const content = page.map((line, lineIndex) => `BT /F1 10 Tf 72 ${720 - lineIndex * 14} Td (${escapePdf(line)}) Tj ET`).join('\n')
    const contentId = addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
    contentIds.push(contentId)
    const pageId = addObject(`<< /Type /Page /Parent 0 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`)
    pageIds.push(pageId)
  }
  const pagesId = addObject(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`)
  for (const pageId of pageIds) objects[pageId - 1] = objects[pageId - 1].replace('/Parent 0 0 R', `/Parent ${pagesId} 0 R`)
  const catalogId = addObject(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`)
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((object, index) => {
    offsets.push(pdf.length)
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xrefOffset = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`
  })
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  return new TextEncoder().encode(pdf).buffer
}

function escapePdf(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}