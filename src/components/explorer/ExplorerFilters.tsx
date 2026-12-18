import type { ReactNode } from 'react'
import { Filter, RotateCcw } from 'lucide-react'
import { Select } from '@/components/common/Select'
import { Button } from '@/components/common/Button'
import { Badge } from '@/components/common/Badge'
import {
  CATEGORY_OPTIONS,
  SEVERITY_OPTIONS,
  SOURCE_OPTIONS,
  VERIFICATION_OPTIONS,
  type GeoFilterState,
} from '@/utils/geoAnalytics'
import type { GeographicType } from '@/types'

const levelOrder: { value: GeographicType; label: string }[] = [
  { value: 'country', label: 'Country' },
  { value: 'state', label: 'State' },
  { value: 'district', label: 'District' },
  { value: 'assembly_constituency', label: 'Assembly constituency' },
  { value: 'ward', label: 'Ward' },
  { value: 'locality', label: 'Locality' },
]

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-[140px] flex-1 flex-col gap-1 sm:flex-none">
      <span className="text-[10px] font-medium uppercase tracking-[0.05em] text-ink-faint">
        {label}
      </span>
      {children}
    </label>
  )
}

export function ExplorerFilters({
  filters,
  onChange,
  onReset,
  level,
  levelIds,
  onLevelChange,
  activeCount,
}: {
  filters: GeoFilterState
  onChange: (next: GeoFilterState) => void
  onReset: () => void
  level: GeographicType
  levelIds: { value: GeographicType; label: string }[]
  onLevelChange: (level: GeographicType) => void
  activeCount: number
}) {
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-card border border-line bg-white p-3 shadow-card">
      <span className="mb-2 inline-flex items-center gap-1.5 self-end text-2xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
        <Filter size={13} /> Filters
        {activeCount > 0 ? <Badge tone="accent">{activeCount}</Badge> : null}
      </span>
      <FilterField label="Category">
        <Select
          size="sm"
          value={filters.category}
          options={CATEGORY_OPTIONS}
          onChange={(value) =>
            onChange({ ...filters, category: value as GeoFilterState['category'] })
          }
          className="w-full sm:w-[170px]"
        />
      </FilterField>
      <FilterField label="Severity">
        <Select
          size="sm"
          value={filters.severity}
          options={SEVERITY_OPTIONS}
          onChange={(value) =>
            onChange({ ...filters, severity: value as GeoFilterState['severity'] })
          }
          className="w-full sm:w-[150px]"
        />
      </FilterField>
      <FilterField label="Source type">
        <Select
          size="sm"
          value={filters.source}
          options={SOURCE_OPTIONS}
          onChange={(value) =>
            onChange({ ...filters, source: value as GeoFilterState['source'] })
          }
          className="w-full sm:w-[160px]"
        />
      </FilterField>
      <FilterField label="Verification">
        <Select
          size="sm"
          value={filters.verification}
          options={VERIFICATION_OPTIONS}
          onChange={(value) =>
            onChange({ ...filters, verification: value as GeoFilterState['verification'] })
          }
          className="w-full sm:w-[180px]"
        />
      </FilterField>
      <FilterField label="Geographic level">
        <Select
          size="sm"
          value={level}
          options={levelOrder.filter((option) => levelIds.some((item) => item.value === option.value))}
          onChange={(value) => onLevelChange(value as GeographicType)}
          className="w-full sm:w-[180px]"
        />
      </FilterField>
      <Button
        variant="ghost"
        size="sm"
        icon={<RotateCcw size={13} />}
        onClick={onReset}
        className="mb-0.5"
      >
        Clear all
      </Button>
    </div>
  )
}
