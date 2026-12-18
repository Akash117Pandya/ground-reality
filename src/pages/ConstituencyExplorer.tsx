import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, MapPin, RotateCcw } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useAsyncData } from '@/hooks/useAsyncData'
import { fetchActivityRecords } from '@/services'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Card, CardBody } from '@/components/common/Card'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { DashboardDateControl } from '@/components/dashboard/DashboardDateControl'
import { GeoNavigator } from '@/components/explorer/GeoNavigator'
import { ExplorerFilters } from '@/components/explorer/ExplorerFilters'
import { GeoKpis } from '@/components/explorer/GeoKpis'
import { ExplorerMap, type ExplorerLayer } from '@/components/explorer/ExplorerMap'
import { HotspotPanel } from '@/components/explorer/HotspotPanel'
import {
  LocalityCategoryChart,
  SeverityDistributionChart,
  WardBarChart,
} from '@/components/explorer/ExplorerCharts'
import { TopLocalitiesTable } from '@/components/explorer/TopLocalitiesTable'
import { LocationDetailPanel } from '@/components/explorer/LocationDetailPanel'
import {
  GEO_COUNTRY_ID,
  GEO_STATE_ID,
  ancestorsOf,
  constituencyEntityId,
  geographicById,
  geographicPathLabel,
  isWithin,
} from '@/data/geography'
import {
  buildIssueLocations,
  buildLocalityCategorySeries,
  buildSeverityAreaSeries,
  buildTopLocalities,
  applyGeoFilters,
  buildWardSeries,
  computeGeoKpis,
  computeHotspots,
  countActiveGeoFilters,
  filterRecordsForGeography,
  SOURCE_OPTIONS,
  VERIFICATION_OPTIONS,
  type GeoFilterState,
  type GeoSearchResult,
  type LocalityRow,
} from '@/utils/geoAnalytics'
import { filterByRange, resolveDashboardRange } from '@/utils/dashboardMetrics'
import { downloadGeoReport } from '@/utils/geoExport'
import type { GeographicHotspot, GeographicType } from '@/types'

const EMPTY_FILTERS: GeoFilterState = {
  category: 'all',
  severity: 'all',
  source: 'all',
  verification: 'all',
}

const levelLabel: Record<GeographicType, string> = {
  country: 'Country',
  state: 'State',
  district: 'District',
  assembly_constituency: 'Assembly constituency',
  ward: 'Ward',
  locality: 'Locality',
}

export default function ConstituencyExplorer() {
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
  const [selectionId, setSelectionId] = useState<string>(() => {
    const ac = selectedConstituencyId ? constituencyEntityId(selectedConstituencyId) : null
    return ac ?? GEO_STATE_ID
  })
  const [filters, setFilters] = useState<GeoFilterState>(EMPTY_FILTERS)
  const [layer, setLayer] = useState<ExplorerLayer>('standard')
  const [fitSignal, setFitSignal] = useState(0)
  const [focus, setFocus] = useState<{ latitude: number; longitude: number; key: number } | null>(
    null,
  )
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null)
  const suppressGlobalSync = useRef(false)
  const previousGlobal = useRef(selectedConstituencyId)

  const entity = geographicById.get(selectionId) ?? geographicById.get(GEO_STATE_ID)!
  const range = useMemo(
    () => resolveDashboardRange(selectedDateRange, customRange),
    [selectedDateRange, customRange],
  )

  // Keep the explorer hierarchy in step with the global constituency selector.
  useEffect(() => {
    if (suppressGlobalSync.current) {
      suppressGlobalSync.current = false
      previousGlobal.current = selectedConstituencyId
      return
    }
    if (selectedConstituencyId) {
      const acId = constituencyEntityId(selectedConstituencyId)
      if (acId && !isWithin(selectionId, acId)) {
        setSelectionId(acId)
        setSelectedIssueId(null)
        setSelectedHotspotId(null)
      }
    } else if (previousGlobal.current) {
      setSelectionId(GEO_STATE_ID)
    }
    previousGlobal.current = selectedConstituencyId
  }, [selectedConstituencyId, selectionId])

  const records = useMemo(() => data ?? [], [data])
  const rangeRecords = useMemo(() => filterByRange(records, range), [records, range])
  const geoRecords = useMemo(
    () => filterRecordsForGeography(rangeRecords, entity),
    [rangeRecords, entity],
  )
  const filteredRecords = useMemo(
    () => applyGeoFilters(geoRecords, filters),
    [geoRecords, filters],
  )

  const issueLocations = useMemo(() => buildIssueLocations(filteredRecords), [filteredRecords])
  const hotspots = useMemo(
    () => computeHotspots(filteredRecords, range.endKey),
    [filteredRecords, range.endKey],
  )
  const kpis = useMemo(
    () => computeGeoKpis(filteredRecords, issueLocations, hotspots),
    [filteredRecords, issueLocations, hotspots],
  )
  const wardSeries = useMemo(() => buildWardSeries(filteredRecords), [filteredRecords])
  const localitySeries = useMemo(
    () => buildLocalityCategorySeries(filteredRecords),
    [filteredRecords],
  )
  const severitySeries = useMemo(
    () => buildSeverityAreaSeries(filteredRecords),
    [filteredRecords],
  )
  const localities = useMemo(
    () => buildTopLocalities(filteredRecords, range.endKey),
    [filteredRecords, range.endKey],
  )

  const selectedPoint = issueLocations.find((point) => point.issue_id === selectedIssueId) ?? null
  const selectedHotspot =
    hotspots.find((hotspot) => hotspot.hotspot_id === selectedHotspotId) ?? null

  useEffect(() => {
    if (selectedIssueId && !issueLocations.some((point) => point.issue_id === selectedIssueId)) {
      setSelectedIssueId(null)
    }
    if (
      selectedHotspotId &&
      !hotspots.some((hotspot) => hotspot.hotspot_id === selectedHotspotId)
    ) {
      setSelectedHotspotId(null)
    }
  }, [issueLocations, hotspots, selectedIssueId, selectedHotspotId])

  const selectEntity = (id: string) => {
    const next = geographicById.get(id)
    if (!next) return
    setSelectionId(id)
    setSelectedIssueId(null)
    setSelectedHotspotId(null)
    const nextConstituency = next.constituency_id ?? ''
    if (nextConstituency !== selectedConstituencyId) {
      suppressGlobalSync.current = true
      setSelectedConstituencyId(nextConstituency)
    }
  }

  const focusOn = (latitude: number, longitude: number) =>
    setFocus({ latitude, longitude, key: Date.now() })

  const handleSearchPick = (result: GeoSearchResult) => {
    if (result.entityId) selectEntity(result.entityId)
    setSelectedHotspotId(null)
    setSelectedIssueId(result.issueId ?? null)
    if (typeof result.latitude === 'number' && typeof result.longitude === 'number') {
      focusOn(result.latitude, result.longitude)
    }
    if (result.issueId) setLayer('standard')
  }

  const handleHotspotSelect = (hotspot: GeographicHotspot) => {
    setSelectedHotspotId(hotspot.hotspot_id)
    setSelectedIssueId(null)
    focusOn(hotspot.center_latitude, hotspot.center_longitude)
  }

  const handleLocalitySelect = (row: LocalityRow) => {
    selectEntity(row.localityId)
    focusOn(row.latitude, row.longitude)
  }

  const handleResetFilters = () => {
    setFilters(EMPTY_FILTERS)
    setSelectedDateRange('30d')
    selectEntity(GEO_STATE_ID)
    setSelectedIssueId(null)
    setSelectedHotspotId(null)
    setFitSignal((value) => value + 1)
  }

  const chain = ancestorsOf(selectionId)
  const levelIds = chain.map((item) => ({
    value: item.geographic_type,
    label: levelLabel[item.geographic_type],
  }))

  const handleLevelChange = (level: GeographicType) => {
    const target = chain.find((item) => item.geographic_type === level)
    if (target) selectEntity(target.geographic_id)
  }

  const detail = (() => {
    if (selectedPoint) {
      return {
        title: selectedPoint.issue_title,
        hierarchy: geographicPathLabel(selectedPoint.geographic_id),
        latitude: selectedPoint.latitude,
        longitude: selectedPoint.longitude,
        records: filteredRecords.filter((record) => record.issue_id === selectedPoint.issue_id),
        kind: 'issue' as const,
        hotspot: null,
      }
    }
    if (selectedHotspot) {
      return {
        title: selectedHotspot.hotspot_name,
        hierarchy: `${selectedHotspot.ward} · ${selectedHotspot.constituency_name} · grid cluster`,
        latitude: selectedHotspot.center_latitude,
        longitude: selectedHotspot.center_longitude,
        records: selectedHotspot.records ?? [],
        kind: 'hotspot' as const,
        hotspot: selectedHotspot,
      }
    }
    return {
      title: entity.geographic_name,
      hierarchy: geographicPathLabel(entity.geographic_id),
      latitude: entity.latitude,
      longitude: entity.longitude,
      records: filteredRecords,
      kind: 'area' as const,
      hotspot: null,
    }
  })()

  const activeFilterCount = countActiveGeoFilters(filters)
  const filterSummary = [
    `Category: ${filters.category === 'all' ? 'All' : filters.category}`,
    `Severity: ${filters.severity === 'all' ? 'All' : filters.severity}`,
    `Source: ${SOURCE_OPTIONS.find((option) => option.value === filters.source)?.label}`,
    `Verification: ${
      VERIFICATION_OPTIONS.find((option) => option.value === filters.verification)?.label
    }`,
    `Level: ${levelLabel[entity.geographic_type]}`,
  ]

  const handleExport = () => {
    downloadGeoReport({
      entity,
      rangeLabel: range.label,
      startKey: range.startKey,
      endKey: range.endKey,
      filterSummary,
      generatedAt: new Date().toISOString(),
      kpis,
      hotspots,
      localities,
      wardSeries,
      severitySeries,
      issueLocations,
    })
  }

  const fitKey = `${selectionId}|${filters.category}|${filters.severity}|${filters.source}|${
    filters.verification
  }|${range.startKey}|${range.endKey}|${issueLocations.map((point) => point.issue_id).join(',')}`

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-[#FDE68A] bg-[#FDF8EE] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#8A6420]">
        SYNTHETIC DATA – DEMONSTRATION ENVIRONMENT
      </div>

      <PageHeader
        title="Constituency Explorer"
        description="Explore public concerns, issue distribution and geographic hotspots across constituencies."
        eyebrow={
          <>
            <Badge tone="outline">Overview</Badge>
            <Badge tone="accent">Core module</Badge>
            <Badge tone="neutral">GIS prototype</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              icon={<RotateCcw size={14} />}
              onClick={handleResetFilters}
            >
              Reset filters
            </Button>
            <Button
              variant="primary"
              icon={<Download size={14} />}
              onClick={handleExport}
              disabled={!data}
            >
              Export report
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <MapPin size={11} className="text-accent" />
              Global constituency:
              <span className="font-medium text-ink">
                {selectedConstituency?.constituency_name ?? 'All Constituencies'}
              </span>
            </span>
            <DashboardDateControl
              value={selectedDateRange}
              onChange={setSelectedDateRange}
              custom={customRange}
              onCustomChange={setCustomRange}
            />
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Scope: <span className="font-medium text-ink">{levelLabel[entity.geographic_type]}</span>
              <span className="text-ink-faint">·</span>
              {range.label}
            </span>
          </>
        }
      />

      <GeoNavigator
        selectionId={selectionId}
        onSelect={selectEntity}
        onSearchPick={handleSearchPick}
      />

      <ExplorerFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
        level={entity.geographic_type}
        levelIds={levelIds}
        onLevelChange={handleLevelChange}
        activeCount={activeFilterCount}
      />

      {error ? (
        <Card>
          <CardBody>
            <ErrorState message={error} onRetry={reload} />
          </CardBody>
        </Card>
      ) : loading && !data ? (
        <div className="space-y-4">
          <GeoKpis metrics={[]} loading />
          <Card>
            <CardBody>
              <LoadingState label="Loading geographic intelligence" rows={6} />
            </CardBody>
          </Card>
        </div>
      ) : (
        <>
          <GeoKpis metrics={kpis} />

          <div className="grid gap-4 xl:grid-cols-12">
            <ExplorerMap
              className="xl:col-span-7"
              points={issueLocations}
              mode={layer}
              onModeChange={setLayer}
              selectedIssueId={selectedIssueId}
              onSelectPoint={(point) => {
                setSelectedIssueId(point.issue_id)
                setSelectedHotspotId(null)
              }}
              focus={focus}
              fitKey={fitKey}
              fitSignal={fitSignal}
              onResetView={() => {
                setFocus(null)
                setFitSignal((value) => value + 1)
              }}
            />
            <div className="xl:col-span-5">
              <LocationDetailPanel
                title={detail.title}
                hierarchy={detail.hierarchy}
                latitude={detail.latitude}
                longitude={detail.longitude}
                records={detail.records}
                rangeEndKey={range.endKey}
                selectionKind={detail.kind}
                hotspot={detail.hotspot}
                onClear={
                  detail.kind === 'area'
                    ? undefined
                    : () => {
                        setSelectedIssueId(null)
                        setSelectedHotspotId(null)
                      }
                }
              />
            </div>
          </div>

          <HotspotPanel hotspots={hotspots} onSelectHotspot={handleHotspotSelect} />

          <div className="grid gap-4 xl:grid-cols-2">
            <WardBarChart data={wardSeries} />
            <SeverityDistributionChart data={severitySeries} />
          </div>

          <LocalityCategoryChart
            data={localitySeries.data}
            categories={localitySeries.categories}
          />

          <TopLocalitiesTable rows={localities} onSelectLocality={handleLocalitySelect} />

          <p className="text-2xs text-ink-faint">
            {filteredRecords.length.toLocaleString('en-IN')} synthetic records in view. All
            boundaries, wards, localities and coordinates are fictional. Report density is a
            demonstration measure and not a verified real-world risk. Hierarchy root:{' '}
            {geographicPathLabel(GEO_COUNTRY_ID)}.
          </p>
        </>
      )}
    </div>
  )
}
