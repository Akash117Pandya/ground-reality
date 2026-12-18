import { SIMULATED_NOW_ISO, SIMULATED_TODAY } from '@/data/activity'
import type { ActivityRecord } from '@/types'
import {
  SOURCE_LABELS,
  type CategorySlice,
  type DashboardInsight,
  type KpiMetric,
  type PerformanceRow,
  type RankedIssue,
} from './dashboardMetrics'
import { formatDateTime, formatNumber } from './format'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface DashboardReportSummary {
  constituencyLabel: string
  rangeLabel: string
  startKey: string
  endKey: string
  generatedAt: string
  kpis: KpiMetric[]
  distribution: CategorySlice[]
  topIssues: RankedIssue[]
  insights: DashboardInsight[]
  activity: ActivityRecord[]
  performance: PerformanceRow[]
}

/** Build a standalone HTML report of the current dashboard view. */
export function buildDashboardReportHtml(summary: DashboardReportSummary): string {
  const kpiRows = summary.kpis
    .map(
      (kpi) =>
        `<tr><td>${escapeHtml(kpi.label)}</td><td class="num">${formatNumber(
          kpi.value,
        )}</td><td>${escapeHtml(kpi.description)}</td></tr>`,
    )
    .join('')

  const categoryRows = summary.distribution
    .map(
      (slice) =>
        `<tr><td>${escapeHtml(slice.category)}</td><td class="num">${formatNumber(
          slice.count,
        )}</td><td class="num">${slice.percentage.toFixed(1)}%</td></tr>`,
    )
    .join('')

  const issueRows = summary.topIssues
    .map(
      (issue, index) =>
        `<tr><td class="num">${index + 1}</td><td>${escapeHtml(issue.title)}<div class="muted">${escapeHtml(
          issue.category,
        )} · ${escapeHtml(issue.constituencyName)} · ${escapeHtml(issue.ward)}</div></td><td class="num">${formatNumber(
          issue.count,
        )}</td><td class="num">${issue.percentage.toFixed(1)}%</td><td>${escapeHtml(
          issue.severity,
        )}</td><td>${escapeHtml(issue.status.replace('_', ' '))}</td></tr>`,
    )
    .join('')

  const insightCards = summary.insights
    .map(
      (insight) => `<div class="card">
        <p class="eyebrow">${escapeHtml(insight.label)}</p>
        <h3>${escapeHtml(insight.title)}</h3>
        <p class="emphasis">${escapeHtml(insight.emphasis)}</p>
        <p>${escapeHtml(insight.explanation)}</p>
        <dl>${insight.meta
          .map(
            (row) =>
              `<div><dt>${escapeHtml(row.label)}</dt><dd>${escapeHtml(row.value)}</dd></div>`,
          )
          .join('')}</dl>
        <p class="muted">Confidence ${(insight.confidence * 100).toFixed(0)}% · Generated ${escapeHtml(
          formatDateTime(insight.generatedAt),
        )} · References: ${escapeHtml(insight.supportingRecordIds.join(', ') || 'none')}</p>
      </div>`,
    )
    .join('')

  const activityRows = summary.activity
    .map(
      (record) => `<tr>
        <td>${escapeHtml(SOURCE_LABELS[record.source_type])}</td>
        <td>${escapeHtml(record.description)}</td>
        <td>${escapeHtml(record.issue_category)}</td>
        <td>${escapeHtml(record.ward)}</td>
        <td>${escapeHtml(formatDateTime(record.timestamp))}</td>
        <td>${escapeHtml(record.verification_status.replace('_', ' '))}</td>
      </tr>`,
    )
    .join('')

  const performanceRows = summary.performance
    .map(
      (row) => `<tr>
        <td>${escapeHtml(row.constituencyName)}<div class="muted">${escapeHtml(row.district)}</div></td>
        <td class="num">${formatNumber(row.totalReports)}</td>
        <td class="num">${formatNumber(row.activeIssues)}</td>
        <td class="num">${formatNumber(row.criticalIssues)}</td>
        <td class="num">${formatNumber(row.resolvedComplaints)}</td>
        <td>${escapeHtml(row.leadingIssue)}</td>
      </tr>`,
    )
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Ground Reality · Command Center report</title>
<style>
  body { font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif; color: #172033; margin: 0; padding: 32px; background: #f5f7fa; }
  .wrap { max-width: 1000px; margin: 0 auto; background: #fff; border: 1px solid #e6eaf0; border-radius: 10px; padding: 28px 32px; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  h2 { font-size: 17px; margin: 28px 0 10px; border-bottom: 1px solid #e6eaf0; padding-bottom: 6px; }
  h3 { font-size: 14px; margin: 2px 0 6px; }
  p { font-size: 13px; line-height: 1.55; margin: 0 0 8px; }
  .muted { color: #64748B; font-size: 11px; }
  .eyebrow { color: #0f8c83; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; }
  .meta { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 0; font-size: 12px; color: #64748B; }
  .meta span { border: 1px solid #e6eaf0; border-radius: 6px; padding: 4px 8px; }
  .badge { background: #e4f6f4; color: #0f8c83; border: 1px solid #c7ede9; border-radius: 999px; padding: 4px 10px; font-size: 11px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { text-align: left; background: #f8fafc; color: #64748B; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; padding: 8px; border: 1px solid #e6eaf0; }
  td { padding: 8px; border: 1px solid #e6eaf0; vertical-align: top; }
  td.num, th.num { text-align: right; white-space: nowrap; }
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .card { border: 1px solid #e6eaf0; border-radius: 8px; padding: 14px; }
  .emphasis { font-weight: 700; color: #101d35; }
  dl { margin: 8px 0; }
  dl div { display: flex; justify-content: space-between; gap: 12px; font-size: 11px; padding: 3px 0; border-top: 1px dashed #e6eaf0; }
  dt { color: #64748B; } dd { margin: 0; text-align: right; }
  footer { margin-top: 26px; border-top: 1px solid #e6eaf0; padding-top: 12px; }
  @media (max-width: 760px) { .cards { grid-template-columns: 1fr; } body { padding: 12px; } .wrap { padding: 16px; } }
  @media print { body { background: #fff; padding: 0; } .wrap { border: 0; } }
</style>
</head>
<body>
<div class="wrap">
  <span class="badge">Simulated data · prototype report</span>
  <h1>Command Center report</h1>
  <p>Your real-time overview of constituency intelligence and public concerns.</p>
  <div class="meta">
    <span>Scope: ${escapeHtml(summary.constituencyLabel)}</span>
    <span>Period: ${escapeHtml(summary.rangeLabel)} (${escapeHtml(summary.startKey)} to ${escapeHtml(
      summary.endKey,
    )})</span>
    <span>Generated: ${escapeHtml(formatDateTime(summary.generatedAt))}</span>
  </div>

  <h2>KPI summary</h2>
  <table><thead><tr><th>Metric</th><th class="num">Value</th><th>Definition</th></tr></thead><tbody>${kpiRows}</tbody></table>

  <h2>Public issues distribution</h2>
  <table><thead><tr><th>Category</th><th class="num">Reports</th><th class="num">Share</th></tr></thead><tbody>${categoryRows}</tbody></table>

  <h2>Top issues</h2>
  <table><thead><tr><th class="num">#</th><th>Issue</th><th class="num">Reports</th><th class="num">Share</th><th>Severity</th><th>Status</th></tr></thead><tbody>${issueRows}</tbody></table>

  <h2>AI intelligence briefing</h2>
  <div class="cards">${insightCards}</div>

  <h2>Recent activity</h2>
  <table><thead><tr><th>Source</th><th>Description</th><th>Category</th><th>Ward</th><th>Timestamp</th><th>Verification</th></tr></thead><tbody>${activityRows}</tbody></table>

  <h2>Constituency performance</h2>
  <table><thead><tr><th>Constituency</th><th class="num">Reports</th><th class="num">Active</th><th class="num">Critical</th><th class="num">Resolved</th><th>Leading issue</th></tr></thead><tbody>${performanceRows}</tbody></table>

  <footer>
    <p class="muted">All constituencies, issues, reports and insights in this report are synthetic. Insight cards are deterministic calculations over the sample data, not live AI output. Ground Reality frontend prototype, exported ${escapeHtml(
      formatDateTime(SIMULATED_NOW_ISO),
    )}.</p>
  </footer>
</div>
</body>
</html>`
}

/** Download the report as a self-contained HTML file. */
export function downloadDashboardReport(summary: DashboardReportSummary): void {
  const html = buildDashboardReportHtml(summary)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `constituency-pulse-command-center-${SIMULATED_TODAY}.html`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
