import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Layers, MapPin } from 'lucide-react'
import { Card, CardHeader } from '@/components/common/Card'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { categoryColors } from '@/constants/design'
import { cn } from '@/utils/cn'
import { formatNumber } from '@/utils/format'
import type { MapPoint } from '@/utils/dashboardMetrics'
import type { IssueCategory } from '@/types'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const POPUP_STYLE =
  'font-family:Inter,system-ui,sans-serif;color:#172033;font-size:12px;line-height:1.5;min-width:170px;'

export function HotspotMap({
  points,
  selectedCategory,
}: {
  points: MapPoint[]
  selectedCategory: IssueCategory | null
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)
  const lastFitRef = useRef('')
  const [hidden, setHidden] = useState<IssueCategory[]>([])

  const categories = useMemo(() => {
    const counts = new Map<IssueCategory, number>()
    for (const point of points) {
      counts.set(point.category, (counts.get(point.category) ?? 0) + point.count)
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
  }, [points])

  useEffect(() => {
    setHidden((previous) =>
      previous.filter((category) => points.some((point) => point.category === category)),
    )
  }, [points])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: true,
    }).setView([22.9, 79.15], 6)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    mapRef.current = map
    const timer = window.setTimeout(() => map.invalidateSize(), 200)
    const onResize = () => map.invalidateSize()
    window.addEventListener('resize', onResize)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    layerRef.current?.remove()
    const group = L.layerGroup()
    const visible = points.filter((point) => !hidden.includes(point.category))

    for (const point of visible) {
      const color = categoryColors[point.category] ?? '#64748B'
      const radius = Math.min(20, 6 + Math.sqrt(point.count) * 1.15)
      const marker = L.circleMarker([point.latitude, point.longitude], {
        radius,
        color: '#FFFFFF',
        weight: 1.5,
        opacity: 0.95,
        fillColor: color,
        fillOpacity: 0.85,
      })
      marker.bindPopup(`<div style="${POPUP_STYLE}">
        <strong>${escapeHtml(point.title)}</strong>
        <div style="color:#64748B;font-size:11px;margin-top:2px;">${escapeHtml(
          point.category,
        )} · ${escapeHtml(point.ward)}</div>
        <div style="color:#64748B;font-size:11px;">${escapeHtml(point.constituencyName)}</div>
        <div style="margin-top:6px;display:flex;justify-content:space-between;gap:10px;">
          <span>${formatNumber(point.count)} synthetic mentions</span>
          <span style="text-transform:capitalize;color:#B23C39;">${escapeHtml(point.severity)}</span>
        </div>
        <div style="margin-top:4px;color:#94A3B8;font-size:10px;">Synthetic coordinates · not a real incident</div>
      </div>`)
      group.addLayer(marker)
    }

    group.addTo(map)
    layerRef.current = group

    const fitKey = visible.map((point) => point.issueId).join('|')
    if (fitKey && fitKey !== lastFitRef.current) {
      const bounds = L.latLngBounds(visible.map((point) => [point.latitude, point.longitude]))
      if (bounds.isValid()) {
        map.fitBounds(bounds, {
          padding: [28, 28],
          maxZoom: selectedCategory ? 11 : 9,
        })
        lastFitRef.current = fitKey
      }
    }
  }, [points, hidden, selectedCategory])

  const toggleCategory = (category: IssueCategory) => {
    setHidden((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category],
    )
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader
        title="Issue Hotspots"
        subtitle="Synthetic issue coordinates · zoom and pan to explore"
        action={<SimulatedBadge>Simulated coordinates</SimulatedBadge>}
      />
      <div
        ref={containerRef}
        role="application"
        aria-label="Map of synthetic issue hotspots"
        className="h-[300px] w-full bg-[#EEF2F7] outline-none"
      />
      <div className="flex flex-1 flex-col gap-2 border-t border-line p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-2xs font-medium text-ink-muted">
            <Layers size={12} /> Map layers
          </p>
          {hidden.length > 0 ? (
            <button
              type="button"
              onClick={() => setHidden([])}
              className="text-[10px] font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline"
            >
              Show all layers
            </button>
          ) : null}
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {categories.map(([category, count]) => {
            const isHidden = hidden.includes(category)
            return (
              <li key={category}>
                <button
                  type="button"
                  onClick={() => toggleCategory(category)}
                  aria-pressed={!isHidden}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] transition-colors',
                    isHidden
                      ? 'border-line bg-white text-ink-faint line-through'
                      : 'border-line bg-[#F8FAFC] text-ink-muted hover:border-[#CFD8E4]',
                  )}
                >
                  <span
                    className={cn('h-2 w-2 rounded-full', isHidden && 'opacity-30')}
                    style={{ backgroundColor: categoryColors[category] ?? '#64748B' }}
                    aria-hidden
                  />
                  {category}
                  <span className="tabular-nums text-ink-faint">{formatNumber(count)}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-auto flex items-start gap-1 text-[10px] leading-4 text-ink-faint">
          <MapPin size={10} className="mt-0.5 shrink-0" />
          Base map © OpenStreetMap contributors. All markers, wards and issue points are synthetic
          and must not be read as real incidents.
        </p>
      </div>
    </Card>
  )
}
