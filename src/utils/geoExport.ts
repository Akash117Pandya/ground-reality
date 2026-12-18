import { SIMULATED_TODAY } from '@/data/activity'
import type { GeographicEntity, GeographicHotspot, IssueLocation } from '@/types'
import { formatDateTime, formatNumber } from './format'
import type { GeoKpi, LocalityRow, SeverityAreaPoint, WardSeriesPoint } from './geoAnalytics'
import { geographicPathLabel } from '@/data/geography'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface GeoReportSummary {
  entity: GeographicEntity
  rangeLabel: string
  startKey: string
  endKey: string
  filterSummary: string[]
  generatedAt: string
  kpis: GeoKpi[]
  hotspots: GeographicHotspot[]
  localities: LocalityRow[]
  wardSeries: WardSeriesPoint[]
  severitySeries: SeverityAreaPoint[]
  issueLocations: IssueLocation[]
}

/** Build a standalone HTML report of the current geographic view. */
export function buildGeoReportHtml(summary: GeoReportSummary): string {
  const kpiRows = summary.kpis
    .map(
      (kpi) =>
        `<tr><td>${escapeHtml(kpi.label)}</td><td class="num">${formatNumber(kpi.value)}</td><td>${escapeHtml(
          kpi.description,
        )}</td></tr>`,
    )
    .join('')

  const hotspotRows = summary.hotspots
    .slice(0, 12)
    .map(
      (hotspot, index) => `<tr>
        <td class="num">${index + 1}</td>
        <td>${escapeHtml(hotspot.hotspot_name)}</td>
        <td>${escapeHtml(hotspot.dominant_issue)}</td>
        <td class="num">${formatNumber(hotspot.total_reports)}</td>
        <td class="num">${formatNumber(hotspot.unique_issue_count)}</td>
        <td>${hotspot.severity_breakdown.critical}C · ${hotspot.severity_breakdown.high}H · ${hotspot.severity_breakdown.medium}M · ${hotspot.severity_breakdown.low}L</td>
        <td class="mono">${hotspot.center_latitude.toFixed(5)}, ${hotspot.center_longitude.toFixed(5)}</td>
        <td>${hotspot.trend_direction} ${hotspot.trend_percent}%</td>
      </tr>`,
    )
    .join('')

  const localityRows = summary.localities
    .map(
      (row) => `<tr>
        <td>${escapeHtml(row.locality)}</td>
        <td>${escapeHtml(row.ward)}</td>
        <td>${escapeHtml(row.constituencyName)}</td>
        <td class="num">${formatNumber(row.reports)}</td>
        <td>${escapeHtml(row.dominantIssue)}</td>
        <td>${row.trendDirection} ${row.trendPercent}%</td>
      </tr>`,
    )
    .join('')

  const wardRows = summary.wardSeries
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.ward)}</td><td>${escapeHtml(row.constituencyName)}</td><td class="num">${formatNumber(
          row.reports,
        )}</td></tr>`,
    )
    .join('')

  const severityRows = summary.severitySeries
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.area)}</td><td class="num">${row.critical}</td><td class="num">${row.high}</td><td class="num">${row.medium}</td><td class="num">${row.low}</td><td class="num">${row.total}</td></tr>`,
    )
    .join('')

  const markerRows = summary.issueLocations
    .map(
      (point) => `<tr>
        <td class="mono">${escapeHtml(point.issue_id)}</td>
        <td>${escapeHtml(point.issue_category)}</td>
        <td>${escapeHtml(point.issue_title)}</td>
        <td>${escapeHtml(point.ward)}</td>
        <td class="mono">${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}</td>
        <td class="num">${formatNumber(point.report_count)}</td>
        <td>${escapeHtml(point.severity)}</td>
      </tr>`,
    )
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Ground Reality · Constituency Explorer report</title>
<style>
  body { font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif; color: #172033; margin: 0; padding: 32px; background: #f5f7fa; }
  .wrap { max-width: 1040px; margin: 0 auto; background: #fff; border: 1px solid #e6eaf0; border-radius: 10px; padding: 28px 32px; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  h2 { font-size: 17px; margin: 26px 0 10px; border-bottom: 1px solid #e6eaf0; padding-bottom: 6px; }
  p { font-size: 13px; line-height: 1.55; margin: 0 0 8px; }
  .muted { color: #64748B; font-size: 11px; }
  .badge { display: inline-block; background: #fdf4e5; color: #8a6420; border: 1px solid #f6e4c6; border-radius: 999px; padding: 5px 10px; font-size: 10px; font-weight: 700; letter-spacing: 0.06em; }
  .meta { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 0; font-size: 12px; color: #64748B; }
  .meta span { border: 1px solid #e6eaf0; border-radius: 6px; padding: 4px 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { text-align: left; background: #f8fafc; color: #64748B; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; padding: 8px; border: 1px solid #e6eaf0; }
  td { padding: 7px 8px; border: 1px solid #e6eaf0; vertical-align: top; }
  th.num, td.num { text-align: right; white-space: nowrap; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; white-space: nowrap; }
  footer { margin-top: 26px; border-top: 1px solid #e6eaf0; padding-top: 12px; }
  @media (max-width: 760px) { body { padding: 12px; } .wrap { padding: 16px; } }
  @media print { body { background: #fff; padding: 0; } .wrap { border: 0; } }
</style>
</head>
<body>
<div class="wrap">
  <span class="badge">SYNTHETIC DATA – DEMONSTRATION ENVIRONMENT</span>
  <h1>Constituency Explorer report</h1>
  <p>Explore public concerns, issue distribution and geographic hotspots across constituencies.</p>
  <div class="meta">
    <span>Scope: ${escapeHtml(geographicPathLabel(summary.entity.geographic_id))}</span>
    <span>Period: ${escapeHtml(summary.rangeLabel)} (${escapeHtml(summary.startKey)} to ${escapeHtml(summary.endKey)})</span>
    <span>Generated: ${escapeHtml(formatDateTime(summary.generatedAt))}</span>
  </div>
  <p class="muted" style="margin-top:10px">Filters: ${escapeHtml(
    summary.filterSummary.join(' · ') || 'None',
  )}</p>

  <h2>Geographic KPIs</h2>
  <table><thead><tr><th>Metric</th><th class="num">Value</th><th>Definition</th></tr></thead><tbody>${kpiRows}</tbody></table>

  <h2>Geographic issue hotspots</h2>
  <p class="muted">Grid clustering at 0.02° cells (about 2 km). Report concentration is not a real-world severity claim.</p>
  <table><thead><tr><th class="num">#</th><th>Hotspot</th><th>Dominant issue</th><th class="num">Reports</th><th class="num">Clusters</th><th>Severity C/H/M/L</th><th>Coordinates</th><th>Trend</th></tr></thead><tbody>${hotspotRows}</tbody></table>

  <h2>Reports by ward</h2>
  <table><thead><tr><th>Ward</th><th>Constituency</th><th class="num">Reports</th></tr></thead><tbody>${wardRows}</tbody></table>

  <h2>Severity distribution by area</h2>
  <table><thead><tr><th>Area</th><th class="num">Critical</th><th class="num">High</th><th class="num">Medium</th><th class="num">Low</th><th class="num">Total</th></tr></thead><tbody>${severityRows}</tbody></table>

  <h2>Top reporting localities</h2>
  <table><thead><tr><th>Locality</th><th>Ward</th><th>Constituency</th><th class="num">Reports</th><th>Dominant issue</th><th>Trend</th></tr></thead><tbody>${localityRows}</tbody></table>

  <h2>Mapped issue locations</h2>
  <table><thead><tr><th>Issue ID</th><th>Category</th><th>Issue</th><th>Ward</th><th>Coordinates</th><th class="num">Reports</th><th>Severity</th></tr></thead><tbody>${markerRows}</tbody></table>

  <footer>
    <p class="muted">All places, boundaries, coordinates, issues and records in this report are fictional demonstration data. Coordinates are synthetic and must not be treated as verified real-world complaint locations. Ground Reality frontend prototype, exported ${escapeHtml(
      formatDateTime(`${SIMULATED_TODAY}T12:00:00+05:30`),
    )}.</p>
  </footer>
</div>
</body>
</html>`
}

export function downloadGeoReport(summary: GeoReportSummary): void {
  const html = buildGeoReportHtml(summary)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `constituency-pulse-explorer-${SIMULATED_TODAY}.html`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
