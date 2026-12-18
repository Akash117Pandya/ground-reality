import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Filter,
  Layers,
  MapPin,
  Radar,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { MapContainer, GeoJSON, CircleMarker, TileLayer, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { LoadingState } from '@/components/common/LoadingState'
import { formatNumber } from '@/utils/format'
import {
  INDIA_STATES,
  INDIA_UNION_TERRITORIES,
  realWorldIssues,
  type RealWorldIssue,
} from '@/data/realWorld'
import { cn } from '@/utils/cn'

type RequestedCategory =
  | 'Roads and Infrastructure'
  | 'Water Supply'
  | 'Electricity'
  | 'Healthcare'
  | 'Education'
  | 'Transportation'
  | 'Sanitation and Waste'
  | 'Pollution'
  | 'Agriculture'
  | 'Employment'
  | 'Housing'
  | 'Public Services'
  | 'Flooding and Drainage'
  | 'Other'

const REQUESTED_CATEGORIES: RequestedCategory[] = [
  'Roads and Infrastructure',
  'Water Supply',
  'Electricity',
  'Healthcare',
  'Education',
  'Transportation',
  'Sanitation and Waste',
  'Pollution',
  'Agriculture',
  'Employment',
  'Housing',
  'Public Services',
  'Flooding and Drainage',
  'Other',
]

const TIME_FILTERS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7', label: 'Last 7 Days' },
  { value: '15', label: 'Last 15 Days' },
  { value: '30', label: 'Last 30 Days' },
  { value: '60', label: 'Last 60 Days' },
  { value: 'all', label: 'All Time' },
] as const

type TimeFilter = (typeof TIME_FILTERS)[number]['value']

const severityColors: Record<string, string> = {
  Critical: '#DC2626',
  High: '#EA580C',
  Medium: '#EAB308',
  Low: '#0F766E',
}

function mapCategory(raw: RealWorldIssue['issue_category']): RequestedCategory {
  switch (raw) {
    case 'Water Supply':
      return 'Water Supply'
    case 'Electricity':
      return 'Electricity'
    case 'Roads':
    case 'Rural Infrastructure':
      return 'Roads and Infrastructure'
    case 'Traffic':
    case 'Public Transport':
      return 'Transportation'
    case 'Healthcare':
      return 'Healthcare'
    case 'Education':
      return 'Education'
    case 'Employment':
      return 'Employment'
    case 'Agriculture':
      return 'Agriculture'
    case 'Waste Management':
    case 'Sanitation':
      return 'Sanitation and Waste'
    case 'Flooding':
      return 'Flooding and Drainage'
    case 'Pollution':
    case 'Air Quality':
      return 'Pollution'
    case 'Housing':
    case 'Land':
      return 'Housing'
    case 'Public Safety':
    case 'Government Services':
      return 'Public Services'
    default:
      return 'Other'
  }
}

function issueDate(issue: RealWorldIssue): string | null {
  return issue.publication_date ?? issue.latest_update_date ?? issue.event_date
}

const NOW_MS = new Date('2026-12-13T00:00:00+05:30').getTime()
const DAY = 86_400_000

function inTimeRange(issue: RealWorldIssue, filter: TimeFilter): boolean {
  const raw = issueDate(issue)
  if (!raw) return filter === 'all'
  const value = raw.includes('T') ? raw : `${raw}T00:00:00+05:30`
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return false
  if (filter === 'all') return true
  if (filter === 'today') return time >= NOW_MS && time < NOW_MS + DAY
  if (filter === 'yesterday') return time >= NOW_MS - DAY && time < NOW_MS
  const days = Number(filter)
  const cutoff = NOW_MS - days * DAY
  return time >= cutoff
}

const GEO_NAME_TO_STATE: Record<string, string> = {
  'Andaman and Nicobar': 'Andaman and Nicobar Islands',
  Orissa: 'Odisha',
  Uttaranchal: 'Uttarakhand',
  'Dadra and Nagar Haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'Daman and Diu': 'Dadra and Nagar Haveli and Daman and Diu',
}

function geoStateName(feature: any): string {
  const name = String(feature?.properties?.NAME_1 ?? '')
  return GEO_NAME_TO_STATE[name] ?? name
}


interface Cluster {
  id: string
  latitude: number
  longitude: number
  issues: RealWorldIssue[]
}

function buildClusters(points: { lat: number; lng: number; issue: RealWorldIssue }[]): Cluster[] {
  const cell = 0.6
  const grouped = new Map<string, typeof points>()
  for (const point of points) {
    const key = `${Math.floor(point.lat / cell)}_${Math.floor(point.lng / cell)}`
    const list = grouped.get(key) ?? []
    list.push(point)
    grouped.set(key, list)
  }
  return Array.from(grouped.entries()).map(([key, items]) => ({
    id: `cluster-${key}`,
    latitude: items.reduce((s, p) => s + p.lat, 0) / items.length,
    longitude: items.reduce((s, p) => s + p.lng, 0) / items.length,
    issues: items.map((p) => p.issue),
  }))
}

function MapController({
  geojson,
  selectedState,
  geoLayerRef,
}: {
  geojson: any
  selectedState: string
  geoLayerRef: React.MutableRefObject<L.GeoJSON | null>
}) {
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
  }, [map])
  useEffect(() => {
    if (!selectedState || !geoLayerRef.current) return
    const layer = geoLayerRef.current
    let bounds: L.LatLngBounds | null = null
    layer.eachLayer((l: any) => {
      const name = geoStateName(l.feature)
      if (name === selectedState && !bounds) {
        bounds = l.getBounds()
      }
    })
    if (bounds) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 7, animate: true })
    }
  }, [selectedState, geojson, map, geoLayerRef])
  return null
}

function MapReset({ signal }: { signal: number }) {
  const map = useMap()
  useEffect(() => {
    if (signal === 0) return
    map.setView([22.9, 79.15], 5, { animate: true })
  }, [signal, map])
  return null
}

function MapClusters({
  clusters,
  onOpenIssue,
}: {
  clusters: Cluster[]
  onOpenIssue: (issue: RealWorldIssue) => void
}) {
  const map = useMap()
  return (
    <>
      {clusters.map((cluster) => {
        if (cluster.issues.length === 1) {
          const issue = cluster.issues[0]
          return (
            <CircleMarker
              key={issue.issue_id}
              center={[cluster.latitude, cluster.longitude]}
              radius={9}
              pathOptions={{
                color: '#FFFFFF',
                weight: 1.5,
                fillColor: severityColors[issue.severity] ?? '#64748B',
                fillOpacity: 0.9,
              }}
              eventHandlers={{ click: () => onOpenIssue(issue) }}
            >
              <Tooltip direction="top" offset={[0, -6]}>
                {issue.issue_title}
              </Tooltip>
            </CircleMarker>
          )
        }
        return (
          <CircleMarker
            key={cluster.id}
            center={[cluster.latitude, cluster.longitude]}
            radius={Math.min(26, 12 + Math.sqrt(cluster.issues.length) * 3)}
            pathOptions={{
              color: '#FFFFFF',
              weight: 2,
              fillColor: '#142238',
              fillOpacity: 0.82,
            }}
            eventHandlers={{
              click: () => {
                const bounds = L.latLngBounds(
                  cluster.issues
                    .filter((i) => i.latitude != null && i.longitude != null)
                    .map((i) => [i.latitude as number, i.longitude as number]),
                )
                if (bounds.isValid()) {
                  map.fitBounds(bounds, { padding: [40, 40], maxZoom: 9 })
                } else {
                  map.setView([cluster.latitude, cluster.longitude], Math.max(map.getZoom(), 7))
                }
              },
            }}
          >
            <Tooltip permanent direction="center" opacity={1} className="!border-0 !bg-transparent !p-0 !shadow-none">
              <span className="text-[11px] font-bold text-white">{cluster.issues.length}</span>
            </Tooltip>
          </CircleMarker>
        )
      })}
    </>
  )
}

export function IndiaIssuesMap() {
  const [geojson, setGeojson] = useState<any>(null)
  const [loadingGeo, setLoadingGeo] = useState(true)
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all')
  const [stateFilter, setStateFilter] = useState('')
  const [districtFilter, setDistrictFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dataTypeFilter, setDataTypeFilter] = useState('all')
  const [selectedCategories, setSelectedCategories] = useState<RequestedCategory[]>([])
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [stateQuery, setStateQuery] = useState('')
  const [stateOpen, setStateOpen] = useState(false)
  const [selectedIssue, setSelectedIssue] = useState<RealWorldIssue | null>(null)
  const [resetSignal, setResetSignal] = useState(0)
  const geoLayerRef = useRef<L.GeoJSON | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(`${import.meta.env.BASE_URL}geo/india-states.geojson`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        setGeojson(data)
        setLoadingGeo(false)
      })
      .catch(() => {
        if (cancelled) return
        setLoadingGeo(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stateOptions = useMemo(() => [...INDIA_STATES, ...INDIA_UNION_TERRITORIES], [])

  const filteredStateOptions = useMemo(() => {
    const q = stateQuery.trim().toLowerCase()
    if (!q) return stateOptions
    return stateOptions.filter((s) => s.toLowerCase().includes(q))
  }, [stateQuery, stateOptions])

  const activeIssues = useMemo(() => {
    return realWorldIssues.filter((issue) => issue.issue_status !== 'Resolved')
  }, [])

  const timeFiltered = useMemo(() => {
    return activeIssues.filter((issue) => inTimeRange(issue, timeFilter))
  }, [activeIssues, timeFilter])

  const stateFiltered = useMemo(() => {
    if (!stateFilter) return timeFiltered
    return timeFiltered.filter((issue) => issue.state === stateFilter)
  }, [timeFiltered, stateFilter])

  const districtOptions = useMemo(() => {
    const set = new Set<string>()
    for (const issue of stateFiltered) {
      if (issue.district) set.add(issue.district)
    }
    return Array.from(set).sort()
  }, [stateFiltered])

  const districtFiltered = useMemo(() => {
    if (districtFilter === 'all') return stateFiltered
    return stateFiltered.filter((issue) => issue.district === districtFilter)
  }, [stateFiltered, districtFilter])

  const cityOptions = useMemo(() => {
    const set = new Set<string>()
    for (const issue of districtFiltered) {
      if (issue.city_or_locality) set.add(issue.city_or_locality)
    }
    return Array.from(set).sort()
  }, [districtFiltered])

  const geoFiltered = useMemo(() => {
    let list = districtFiltered
    if (cityFilter !== 'all') {
      list = list.filter((issue) => issue.city_or_locality === cityFilter)
    }
    if (selectedCategories.length > 0) {
      list = list.filter((issue) => selectedCategories.includes(mapCategory(issue.issue_category)))
    }
    if (severityFilter !== 'all') {
      list = list.filter((issue) => issue.severity === severityFilter)
    }
    if (statusFilter !== 'all') {
      list = list.filter((issue) => issue.issue_status === statusFilter)
    }
    if (dataTypeFilter !== 'all') {
      list = list.filter((issue) => issue.data_type === dataTypeFilter)
    }
    return list
  }, [districtFiltered, cityFilter, selectedCategories, severityFilter, statusFilter, dataTypeFilter])

  const kpis = useMemo(() => {
    const total = geoFiltered.length
    const critical = geoFiltered.filter((i) => i.severity === 'Critical').length
    const high = geoFiltered.filter((i) => i.severity === 'High').length
    const medium = geoFiltered.filter((i) => i.severity === 'Medium').length
    const low = geoFiltered.filter((i) => i.severity === 'Low').length
    const states = new Set(geoFiltered.map((i) => i.state)).size
    const cities = new Set(
      geoFiltered.map((i) => i.city_or_locality || i.district || '').filter(Boolean),
    ).size
    return { total, critical, high, medium, low, states, cities }
  }, [geoFiltered])

  const markerPoints = useMemo(() => {
    return geoFiltered
      .filter((issue) => issue.latitude != null && issue.longitude != null)
      .map((issue) => ({
        lat: issue.latitude as number,
        lng: issue.longitude as number,
        issue,
      }))
  }, [geoFiltered])

  const coverage = useMemo(() => {
    const states = new Set(geoFiltered.map((issue) => issue.state)).size
    const districts = new Set(geoFiltered.map((issue) => issue.district).filter(Boolean)).size
    const cities = new Set(geoFiltered.map((issue) => issue.city_or_locality).filter(Boolean)).size
    const cityLevel = markerPoints.filter((point) => point.issue.geographic_precision === 'City' || point.issue.geographic_precision === 'Locality').length
    const districtLevel = markerPoints.filter((point) => point.issue.geographic_precision === 'District').length
    const demo = geoFiltered.filter((issue) => issue.data_type === 'demo_synthetic').length
    const genuine = geoFiltered.filter((issue) => issue.data_type !== 'demo_synthetic').length
    return { states, districts, cities, cityLevel, districtLevel, demo, genuine }
  }, [geoFiltered, markerPoints])

  const clusters = useMemo(() => buildClusters(markerPoints), [markerPoints])

  const resetFilters = useCallback(() => {
    setTimeFilter('all')
    setStateFilter('')
    setDistrictFilter('all')
    setCityFilter('all')
    setSeverityFilter('all')
    setStatusFilter('all')
    setDataTypeFilter('all')
    setSelectedCategories([])
    setStateQuery('')
  }, [])

  const toggleCategory = (cat: RequestedCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    )
  }

  const handleStateSelect = (state: string) => {
    setStateFilter(state)
    setDistrictFilter('all')
    setCityFilter('all')
    setStateOpen(false)
    setStateQuery('')
  }

  const geojsonStyle = useCallback(
    (feature: any) => {
      const name = geoStateName(feature)
      const selected = name === stateFilter
      return {
        color: selected ? '#0F766E' : '#94A3B8',
        weight: selected ? 2.5 : 1,
        fillColor: selected ? '#0F766E' : '#E2E8F0',
        fillOpacity: selected ? 0.25 : 0.08,
      }
    },
    [stateFilter],
  )

  const onEachFeature = useCallback(
    (feature: any, layer: L.Layer) => {
      const name = geoStateName(feature)
      const count = geoFiltered.filter((i) => i.state === name).length
      layer.bindTooltip(`${name}${count ? ` · ${count} issues` : ''}`, { sticky: true })
      ;(layer as any).on('click', () => {
        handleStateSelect(name)
      })
    },
    [geoFiltered],
  )

  // Re-bind tooltip counts when filtered data changes by remounting GeoJSON via key
  const geoKey = `${stateFilter}-${geoFiltered.length}`

  if (loadingGeo) {
    return (
      <Card>
        <CardHeader title="India public issues map" subtitle="Loading state boundaries…" />
        <CardBody>
          <LoadingState label="Loading map" rows={4} />
        </CardBody>
      </Card>
    )
  }

  return (
    <section aria-labelledby="india-map" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F4F2] text-[#0F766E]">
            <Radar size={20} aria-hidden />
          </span>
          <div>
            <h2 id="india-map" className="text-base font-semibold text-ink">
              Explore Issues Across India
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">Explore public issues geographically, from national coverage to individual localities.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => { setStateFilter(''); setDistrictFilter('all'); setCityFilter('all'); setResetSignal((s) => s + 1) }} icon={<RotateCcw size={13} />}>
            Reset view
          </Button>
          <Badge tone="warning">Research snapshot · not live government data</Badge>
        </div>
      </div>

      {/* KPIs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {[
          { label: 'Total active issues', value: kpis.total },
          { label: 'Critical issues', value: kpis.critical },
          { label: 'High severity', value: kpis.high },
          { label: 'Medium severity', value: kpis.medium },
          { label: 'Low severity', value: kpis.low },
          { label: 'States affected', value: kpis.states },
          { label: 'Cities affected', value: kpis.cities },
        ].map((item) => (
          <div key={item.label} className="rounded-card border border-line bg-white p-3 shadow-card">
            <p className="text-2xs font-medium uppercase tracking-[0.05em] text-ink-faint">{item.label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-ink">{formatNumber(item.value)}</p>
          </div>
        ))}
      </div>

      {/* Coverage indicator */}
      <div className="rounded-card border border-line bg-white p-3 shadow-card">
        <p className="text-xs font-semibold text-ink">Map coverage</p>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-ink-muted sm:grid-cols-4 lg:grid-cols-7">
          <span>States/UTs: <strong className="text-ink">{coverage.states}</strong></span>
          <span>Districts: <strong className="text-ink">{coverage.districts}</strong></span>
          <span>Cities: <strong className="text-ink">{coverage.cities}</strong></span>
          <span>Mapped issues: <strong className="text-ink">{formatNumber(markerPoints.length)}</strong></span>
          <span>City-level: <strong className="text-ink">{formatNumber(coverage.cityLevel)}</strong></span>
          <span>District-level: <strong className="text-ink">{formatNumber(coverage.districtLevel)}</strong></span>
          <span>Demo vs genuine: <strong className="text-ink">{coverage.demo}/{coverage.genuine}</strong></span>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-card border border-line bg-white p-3 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {TIME_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setTimeFilter(f.value)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs transition-colors',
                  timeFilter === f.value
                    ? 'border-accent bg-accent text-white'
                    : 'border-line bg-white text-ink-muted hover:border-accent/40 hover:text-ink',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {/* State searchable dropdown */}
          <div className="relative">
            <div className="flex h-9 items-center gap-2 rounded-md border border-line bg-white px-2">
              <Search size={13} className="text-ink-faint" />
              <input
                value={stateOpen ? stateQuery : stateFilter || 'All India'}
                onFocus={() => {
                  setStateOpen(true)
                  setStateQuery('')
                }}
                onChange={(e) => {
                  setStateOpen(true)
                  setStateQuery(e.target.value)
                }}
                placeholder="All India"
                className="h-full w-full bg-transparent text-sm text-ink outline-none"
                aria-label="State"
              />
              {stateFilter ? (
                <button
                  type="button"
                  onClick={() => handleStateSelect('')}
                  className="text-ink-faint hover:text-ink"
                  aria-label="Clear state"
                >
                  <X size={13} />
                </button>
              ) : null}
            </div>
            {stateOpen ? (
              <div className="absolute z-[1000] mt-1 max-h-56 w-full overflow-auto rounded-md border border-line bg-white shadow-raised">
                <button
                  type="button"
                  onClick={() => handleStateSelect('')}
                  className="block w-full px-3 py-1.5 text-left text-sm hover:bg-[#F1F5F9]"
                >
                  All India
                </button>
                {filteredStateOptions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleStateSelect(s)}
                    className={cn(
                      'block w-full px-3 py-1.5 text-left text-sm hover:bg-[#F1F5F9]',
                      stateFilter === s && 'bg-accent-soft text-accent-dark',
                    )}
                  >
                    {s}
                  </button>
                ))}
                {filteredStateOptions.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-ink-muted">No matching state.</p>
                ) : null}
              </div>
            ) : null}
          </div>

          <select
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value)
              setCityFilter('all')
            }}
            className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
            aria-label="District"
          >
            <option value="all">All districts</option>
            {districtOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
            aria-label="City or locality"
          >
            <option value="all">All cities / localities</option>
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
            aria-label="Severity"
          >
            <option value="all">All severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
            aria-label="Status"
          >
            <option value="all">All statuses</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Emerging">Emerging</option>
            <option value="Historical">Historical</option>
          </select>

          <select
            value={dataTypeFilter}
            onChange={(e) => setDataTypeFilter(e.target.value)}
            className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
            aria-label="Data type"
          >
            <option value="all">All data types</option>
            <option value="verified_research">Verified research</option>
            <option value="demo_synthetic">Demonstration</option>
            <option value="citizen_report">Citizen report</option>
          </select>

          <div className="relative">
            <button
              type="button"
              onClick={() => setCategoryOpen((o) => !o)}
              className="flex h-9 w-full items-center justify-between rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent"
              aria-label="Categories"
            >
              <span className="truncate">
                {selectedCategories.length === 0
                  ? 'All categories'
                  : `${selectedCategories.length} selected`}
              </span>
              <Filter size={13} className="text-ink-faint" />
            </button>
            {categoryOpen ? (
              <div className="absolute z-[1000] mt-1 max-h-64 w-full overflow-auto rounded-md border border-line bg-white p-2 shadow-raised">
                {REQUESTED_CATEGORIES.map((cat) => (
                  <label key={cat} className="flex items-center gap-2 px-1 py-1 text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="h-3.5 w-3.5 accent-accent"
                    />
                    {cat}
                  </label>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink-muted">
            {formatNumber(geoFiltered.length)} active issues match these filters
            {stateFilter ? ` in ${stateFilter}` : ''}.
          </p>
          <Button size="sm" variant="secondary" onClick={resetFilters}>
            Clear all filters
          </Button>
        </div>
      </div>

      {/* Map */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Issue map"
          subtitle={
            stateFilter
              ? `${stateFilter} · ${formatNumber(geoFiltered.length)} active issues`
              : `All India · ${formatNumber(geoFiltered.length)} active issues`
          }
          action={<Badge tone="outline">{markerPoints.length} mapped with coordinates</Badge>}
        />
        <CardBody className="p-0">
          <div className="relative h-[520px] w-full">
            <MapContainer
              center={[22.9, 79.15]}
              zoom={5}
              scrollWheelZoom
              className="h-full w-full bg-[#EEF2F7]"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={18}
                attribution="&copy; OpenStreetMap contributors"
              />
              <MapController geojson={geojson} selectedState={stateFilter} geoLayerRef={geoLayerRef} />
              <MapReset signal={resetSignal} />
              {geojson ? (
                <GeoJSON
                  key={geoKey}
                  data={geojson}
                  style={geojsonStyle}
                  onEachFeature={onEachFeature}
                  ref={(layer) => {
                    geoLayerRef.current = layer
                  }}
                />
              ) : null}

              <MapClusters clusters={clusters} onOpenIssue={setSelectedIssue} />
              {markerPoints.length === 0 && geoFiltered.length > 0 ? (
                <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center">
                  <div className="rounded-lg border border-line bg-white/90 px-4 py-3 text-center shadow-card">
                    <p className="text-xs font-semibold text-ink">No exact coordinates available</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">
                      Issues are represented at state level in the filters and KPIs.
                    </p>
                  </div>
                </div>
              ) : null}

              {geoFiltered.length === 0 ? (
                <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center">
                  <div className="rounded-lg border border-line bg-white/90 px-4 py-3 text-center shadow-card">
                    <p className="text-xs font-semibold text-ink">No issues match these filters</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">Change the period, geography or categories.</p>
                  </div>
                </div>
              ) : null}
            </MapContainer>
          </div>
        </CardBody>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2">
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#DC2626' }} /> Critical
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#EA580C' }} /> High
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#EAB308' }} /> Medium
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#0F766E' }} /> Low
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#142238]" /> Cluster
            </span>
          </div>
          <p className="text-[10px] text-ink-faint">
            Only issues with verified coordinates are plotted. State boundaries from a simplified public dataset.
          </p>
        </div>
      </Card>

      {/* Issue detail modal */}
      {selectedIssue ? (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-card border border-line bg-white p-5 shadow-raised">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-2xs text-ink-faint">{selectedIssue.issue_id}</p>
                <h3 className="mt-1 text-base font-semibold text-ink">{selectedIssue.issue_title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedIssue(null)} className="text-ink-faint hover:text-ink">
                <X size={16} />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={selectedIssue.severity === 'Critical' ? 'danger' : selectedIssue.severity === 'High' ? 'warning' : 'outline'}>
                {selectedIssue.severity}
              </Badge>
              <Badge tone="outline">{selectedIssue.issue_category}</Badge>
              <Badge tone={selectedIssue.issue_status === 'Resolved' ? 'success' : 'neutral'}>
                {selectedIssue.issue_status}
              </Badge>
              <Badge tone={selectedIssue.data_type === 'demo_synthetic' ? 'warning' : 'outline'}>
                {selectedIssue.data_type === 'demo_synthetic'
                  ? 'Demonstration data'
                  : selectedIssue.data_type === 'verified_research'
                    ? 'Verified research'
                    : 'Citizen report'}
              </Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md border border-line p-2">
                <p className="text-2xs text-ink-faint">State</p>
                <p className="mt-0.5 font-medium text-ink">{selectedIssue.state}</p>
              </div>
              <div className="rounded-md border border-line p-2">
                <p className="text-2xs text-ink-faint">District</p>
                <p className="mt-0.5 font-medium text-ink">{selectedIssue.district ?? 'Not recorded'}</p>
              </div>
              <div className="rounded-md border border-line p-2">
                <p className="text-2xs text-ink-faint">City / locality</p>
                <p className="mt-0.5 font-medium text-ink">{selectedIssue.city_or_locality ?? 'Not recorded'}</p>
              </div>
              <div className="rounded-md border border-line p-2">
                <p className="text-2xs text-ink-faint">Date reported</p>
                <p className="mt-0.5 font-medium text-ink">{issueDate(selectedIssue) ?? 'Not recorded'}</p>
              </div>
              <div className="rounded-md border border-line p-2 sm:col-span-2">
                <p className="text-2xs text-ink-faint">Location precision</p>
                <p className="mt-0.5 font-medium text-ink">{selectedIssue.geographic_precision ?? 'Not recorded'}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-ink-muted">{selectedIssue.issue_description}</p>
            <p className="mt-2 text-xs text-ink-muted">
              Related citizen reports: recorded as 1 underlying issue. Source: {selectedIssue.source_name} (
              {selectedIssue.verification_status}).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={selectedIssue.source_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                Open source <Layers size={12} />
              </a>
              <Link
                to="/existing-problems"
                onClick={() => setSelectedIssue(null)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                View existing problems <MapPin size={12} />
              </Link>
            </div>
            <p className="mt-3 text-2xs text-ink-faint">
              No private citizen contact details or personal information is shown.
            </p>
          </div>
        </div>
      ) : null}

      {/* Close dropdowns on outside click */}
      {stateOpen || categoryOpen ? (
        <div
          className="fixed inset-0 z-[900]"
          onClick={() => {
            setStateOpen(false)
            setCategoryOpen(false)
          }}
        />
      ) : null}
    </section>
  )
}