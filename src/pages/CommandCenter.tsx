import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarClock,
  CalendarRange,
  Download,
  MapPin,
  RotateCw,
  X,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useAsyncData } from '@/hooks/useAsyncData'
import { fetchActivityRecords } from '@/services'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { ErrorState } from '@/components/common/ErrorState'
import { Skeleton } from '@/components/common/LoadingState'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { DashboardDateControl } from '@/components/dashboard/DashboardDateControl'
import { KpiSummary } from '@/components/dashboard/KpiSummary'
import { TopIssuesPanel } from '@/components/dashboard/TopIssuesPanel'
import { AIInsightCards } from '@/components/dashboard/AIInsightCards'
import { HotspotMap } from '@/components/dashboard/HotspotMap'
import { RecentActivityPanel } from '@/components/dashboard/RecentActivityPanel'
import { PerformanceTable } from '@/components/dashboard/PerformanceTable'
import { IssueDonutChart } from '@/components/charts/IssueDonutChart'
import { ActivityTrendChart } from '@/components/charts/ActivityTrendChart'
import { downloadDashboardReport } from '@/utils/exportReport'
import { RealWorldIssuesPanel, RealWorldStateComparePanel } from '@/components/realworld/panels'
import {
  buildMapPoints,
  buildTrendData,
  computeCategoryDistribution,
  computeInsights,
  computeKpis,
  computePerformanceRows,
  countBySource,
  filterByCategory,
  filterByConstituency,
  filterByRange,
  filterFeed,
  previousRange,
  rankIssues,
  resolveDashboardRange,
  type DateGranularity,
  type SourceFilter,
} from '@/utils/dashboardMetrics'
import { formatDateTime, formatNumber } from '@/utils/format'
import type { IssueCategory } from '@/types'

export default function CommandCenter() {
  const {
    selectedConstituency,
    selectedConstituencyId,
    setSelectedConstituencyId,
    selectedDateRange,
    setSelectedDateRange,
    customRange,
    setCustomRange,
  } = useApp()

  const { data, loading, error, reload } = useAsyncData(fetchActivityRecords, [])
  const [category, setCategory] = useState<IssueCategory | null>(null)
  const [granularity, setGranularity] = useState<DateGranularity>('daily')
  const [source, setSource] = useState<SourceFilter>('all')
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date())
  const hasLoaded = useRef(false)

  const records = useMemo(() => data ?? [], [data])
  const range = useMemo(
    () => resolveDashboardRange(selectedDateRange, customRange),
    [selectedDateRange, customRange],
  )

  const constituencyRecords = useMemo(
    () => filterByConstituency(records, selectedConstituencyId),
    [records, selectedConstituencyId],
  )
  const currentRecords = useMemo(
    () => filterByRange(constituencyRecords, range),
    [constituencyRecords, range],
  )
  const previousRecords = useMemo(
    () => filterByRange(constituencyRecords, previousRange(range)),
    [constituencyRecords, range],
  )

  const kpis = useMemo(
    () => computeKpis(currentRecords, previousRecords, constituencyRecords, selectedConstituencyId),
    [currentRecords, previousRecords, constituencyRecords, selectedConstituencyId],
  )

  const distribution = useMemo(() => computeCategoryDistribution(currentRecords), [currentRecords])

  const scopedRecords = useMemo(
    () => filterByCategory(currentRecords, category),
    [currentRecords, category],
  )
  const allRankedIssues = useMemo(() => rankIssues(currentRecords), [currentRecords])
  const rankedIssues = useMemo(
    () =>
      category
        ? allRankedIssues.filter((issue) => issue.category === category)
        : allRankedIssues,
    [allRankedIssues, category],
  )
  const topIssues = useMemo(() => rankedIssues.slice(0, 3), [rankedIssues])
  const mapPoints = useMemo(() => buildMapPoints(scopedRecords), [scopedRecords])
  const insights = useMemo(() => computeInsights(scopedRecords), [scopedRecords])
  const feed = useMemo(() => filterFeed(scopedRecords, source), [scopedRecords, source])
  const sourceCounts = useMemo(() => countBySource(scopedRecords), [scopedRecords])

  const trendData = useMemo(
    () => buildTrendData(currentRecords, range, granularity),
    [currentRecords, range, granularity],
  )
  const performanceRows = useMemo(
    () => computePerformanceRows(filterByRange(records, range)),
    [records, range],
  )

  useEffect(() => {
    if (loading) return
    if (data) {
      setLastUpdated(new Date())
      hasLoaded.current = true
    }
  }, [loading, data])

  // Drop a category filter when the new scope no longer contains that category.
  useEffect(() => {
    if (category && distribution.length > 0 && !distribution.some((item) => item.category === category)) {
      setCategory(null)
    }
  }, [category, distribution])

  const constituencyLabel = selectedConstituency
    ? `${selectedConstituency.constituency_name} (${selectedConstituency.district} district)`
    : 'All Constituencies'

  const handleExport = () => {
    downloadDashboardReport({
      constituencyLabel,
      rangeLabel: range.label,
      startKey: range.startKey,
      endKey: range.endKey,
      generatedAt: lastUpdated.toISOString(),
      kpis,
      distribution,
      topIssues: rankedIssues,
      insights,
      activity: filterFeed(scopedRecords, 'all', 20),
      performance: performanceRows,
    })
  }

  const showSkeleton = loading && !data

  return (
    <div className="space-y-5">
      <PageHeader
        title="Command Center"
        description="Your real-time overview of constituency intelligence and public concerns."
        eyebrow={
          <>
            <Badge tone="outline">Overview</Badge>
            <Badge tone="accent">Core module</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              icon={<RotateCw size={14} />}
              loading={loading && Boolean(data)}
              onClick={reload}
              disabled={showSkeleton}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              icon={<Download size={14} />}
              onClick={handleExport}
              disabled={!data || showSkeleton}
            >
              Export report
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <MapPin size={11} className="text-accent" />
              Constituency:
              <span className="font-medium text-ink">{constituencyLabel}</span>
            </span>
            <DashboardDateControl
              value={selectedDateRange}
              onChange={setSelectedDateRange}
              custom={customRange}
              onCustomChange={setCustomRange}
            />
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <CalendarClock size={11} className="text-ink-faint" />
              Last updated: {formatDateTime(lastUpdated.toISOString())}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <CalendarRange size={11} className="text-ink-faint" />
              Period: <span className="font-medium text-ink">{range.label}</span>
            </span>
            {category ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent-soft px-2 py-1 text-2xs font-medium text-accent-dark">
                Category: {category}
                <button
                  type="button"
                  onClick={() => setCategory(null)}
                  aria-label="Clear category filter"
                  className="rounded p-0.5 hover:bg-white/60"
                >
                  <X size={11} />
                </button>
              </span>
            ) : null}
          </>
        }
      />

      {error ? (
        <Card>
          <CardBody>
            <ErrorState message={error} onRetry={reload} />
          </CardBody>
        </Card>
      ) : showSkeleton ? (
        <div className="space-y-4">
          <KpiSummary metrics={[]} loading />
          <div className="grid gap-4 xl:grid-cols-12">
            <Card className="xl:col-span-5">
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mx-auto h-[220px] w-[220px] rounded-full" />
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <Skeleton key={index} className="h-3" />
                  ))}
                </div>
              </div>
            </Card>
            <Card className="xl:col-span-7">
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-[300px] w-full" />
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <>
          <KpiSummary metrics={kpis} />

          <RealWorldIssuesPanel limit={6} compact title="National real-world issue overview" />
          <RealWorldStateComparePanel />

          <Card>
            <CardHeader title="Executive Intelligence Briefing" subtitle="Calculated from the selected scope and period." />
            <CardBody className="space-y-3 text-sm text-ink">
              <p>
                Most important issue: {rankedIssues[0]?.title ?? 'No issue in scope'}
                {rankedIssues[0] ? ` (${rankedIssues[0].category}, ${rankedIssues[0].count} reports).` : '.'}
              </p>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-ink">Priority intelligence</p>
                  <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                    {rankedIssues.slice(0, 5).map((issue) => (
                      <li key={issue.category + issue.title}>
                        {issue.title} · {issue.category} · {issue.count} reports · {issue.trend}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">Emerging concerns</p>
                  <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                    {allRankedIssues
                      .filter((issue) => issue.trend === 'up')
                      .slice(0, 5)
                      .map((issue) => (
                        <li key={issue.category + issue.title}>{issue.title} · {issue.category}</li>
                      ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">Geographic hotspots</p>
                  <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                    {mapPoints.slice(0, 5).map((point) => (
                      <li key={point.issueId}>
                        {point.title} · {point.ward} · {point.count} reports
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="text-2xs text-ink-faint">
                Priority items use report volume, severity and trend direction. All data is synthetic demonstration data.
              </p>
            </CardBody>
          </Card>

          <div className="grid gap-4 xl:grid-cols-12">
            <Card className="flex flex-col xl:col-span-5">
              <CardHeader
                title="Public Issues Distribution"
                subtitle="Raw report share by issue category"
                action={
                  category ? (
                    <Button size="sm" variant="ghost" onClick={() => setCategory(null)}>
                      Clear filter
                    </Button>
                  ) : (
                    <Badge tone="outline">{distribution.length} categories</Badge>
                  )
                }
              />
              <CardBody className="flex flex-1 flex-col justify-center">
                <IssueDonutChart
                  data={distribution}
                  total={currentRecords.length}
                  selected={category}
                  onSelect={setCategory}
                />
              </CardBody>
              <p className="border-t border-line px-5 py-2.5 text-2xs text-ink-faint">
                Select a slice or legend item to filter the top issues, hotspot map and activity
                feed. Percentages use raw mentions in {formatNumber(currentRecords.length)} records.
              </p>
            </Card>

            <div className="xl:col-span-7">
              <ActivityTrendChart
                data={trendData}
                granularity={granularity}
                onGranularityChange={setGranularity}
                loading={loading}
              />
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-6">
              <TopIssuesPanel
                issues={topIssues}
                totalReports={currentRecords.length}
                categoryLabel={category}
              />
            </div>
            <div className="xl:col-span-6">
              <HotspotMap points={mapPoints} selectedCategory={category} />
            </div>
          </div>

          <AIInsightCards insights={insights} />

          <RecentActivityPanel
            records={feed}
            counts={sourceCounts}
            source={source}
            onSourceChange={setSource}
          />

          <PerformanceTable
            rows={performanceRows}
            selectedConstituencyId={selectedConstituencyId}
            onSelectConstituency={setSelectedConstituencyId}
          />

          <p className="text-2xs text-ink-faint">
            All {formatNumber(records.length)} activity records are synthetic. Issue totals are
            de-duplicated by issue cluster; report counts are raw mentions. Insight cards use fixed
            calculations, not a live AI model.
          </p>
        </>
      )}
    </div>
  )
}
