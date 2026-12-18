import { ChevronRight, RotateCcw } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Select } from '@/components/common/Select'
import { GEO_COUNTRY_ID, GEO_STATE_ID, ancestorsOf, childrenOf } from '@/data/geography'
import type { GeographicEntity } from '@/types'
import type { GeoSearchResult } from '@/utils/geoAnalytics'
import { GeoSearch } from './GeoSearch'

const levelLabels: Record<string, string> = {
  country: 'Country',
  state: 'State',
  district: 'District',
  assembly_constituency: 'Assembly constituency',
  ward: 'Ward',
  locality: 'Locality',
}

function optionsFor(entities: GeographicEntity[]) {
  return entities.map((entity) => ({
    value: entity.geographic_id,
    label: entity.geographic_name,
    description:
      entity.geographic_type === 'assembly_constituency'
        ? 'Fictional assembly constituency'
        : undefined,
  }))
}

export function GeoNavigator({
  selectionId,
  onSelect,
  onSearchPick,
}: {
  selectionId: string
  onSelect: (id: string) => void
  onSearchPick: (result: GeoSearchResult) => void
}) {
  const chain = ancestorsOf(selectionId)
  const currentOfType = (type: string) =>
    chain.find((entity) => entity.geographic_type === type)

  const state = currentOfType('state')
  const district = currentOfType('district')
  const constituency = currentOfType('assembly_constituency')
  const ward = currentOfType('ward')
  const locality = currentOfType('locality')

  const states = childrenOf(GEO_COUNTRY_ID)
  const districts = state ? childrenOf(state.geographic_id) : []
  const constituencies = district ? childrenOf(district.geographic_id) : []
  const wards = constituency ? childrenOf(constituency.geographic_id) : []
  const localities = ward ? childrenOf(ward.geographic_id) : []

  return (
    <Card>
      <CardHeader
        title="Geographic Navigation"
        subtitle="Drill from country to state, district, assembly constituency, ward and locality"
        action={<GeoSearch onPick={onSearchPick} />}
      />
      <CardBody className="space-y-3 py-3.5">
        <nav aria-label="Geographic breadcrumb" className="flex flex-wrap items-center gap-1">
          {chain.map((entity, index) => {
            const isLast = index === chain.length - 1
            return (
              <span key={entity.geographic_id} className="flex items-center gap-1">
                {index > 0 ? <ChevronRight size={11} className="text-ink-faint" aria-hidden /> : null}
                <button
                  type="button"
                  onClick={() => onSelect(entity.geographic_id)}
                  aria-current={isLast ? 'page' : undefined}
                  className={
                    isLast
                      ? 'text-xs font-semibold text-ink'
                      : 'text-xs text-ink-muted transition-colors hover:text-ink'
                  }
                >
                  {entity.geographic_name}
                </button>
              </span>
            )
          })}
          <span className="ml-1 rounded-full border border-dashed border-line px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-ink-faint">
            {levelLabels[chain[chain.length - 1]?.geographic_type ?? 'state']}
          </span>
          <button
            type="button"
            onClick={() => onSelect(GEO_STATE_ID)}
            className="ml-auto inline-flex items-center gap-1 text-[10px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RotateCcw size={10} /> Clear selection
          </button>
        </nav>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.05em] text-ink-faint">
              State
            </span>
            <Select
              size="sm"
              value={state?.geographic_id ?? ''}
              options={optionsFor(states)}
              onChange={onSelect}
              className="w-full"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.05em] text-ink-faint">
              District
            </span>
            <Select
              size="sm"
              value={district?.geographic_id ?? ''}
              options={optionsFor(districts)}
              onChange={(value) => onSelect(value || state?.geographic_id || GEO_STATE_ID)}
              placeholder="All districts"
              className="w-full"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.05em] text-ink-faint">
              Assembly constituency
            </span>
            <Select
              size="sm"
              value={constituency?.geographic_id ?? ''}
              options={optionsFor(constituencies)}
              onChange={(value) =>
                onSelect(value || district?.geographic_id || state?.geographic_id || GEO_STATE_ID)
              }
              placeholder="All constituencies"
              className="w-full"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.05em] text-ink-faint">
              Ward
            </span>
            <Select
              size="sm"
              value={ward?.geographic_id ?? ''}
              options={optionsFor(wards)}
              onChange={(value) =>
                onSelect(
                  value ||
                    constituency?.geographic_id ||
                    district?.geographic_id ||
                    state?.geographic_id ||
                    GEO_STATE_ID,
                )
              }
              placeholder="All wards"
              className="w-full"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.05em] text-ink-faint">
              Locality
            </span>
            <Select
              size="sm"
              value={locality?.geographic_id ?? ''}
              options={optionsFor(localities)}
              onChange={(value) =>
                onSelect(
                  value ||
                    ward?.geographic_id ||
                    constituency?.geographic_id ||
                    district?.geographic_id ||
                    state?.geographic_id ||
                    GEO_STATE_ID,
                )
              }
              placeholder="All localities"
              className="w-full"
            />
          </label>
        </div>

        <p className="text-[10px] leading-4 text-ink-faint">
          All administrative names, wards and localities are fictional demonstration data. Selecting
          an assembly constituency also updates the global constituency selector.
        </p>
      </CardBody>
    </Card>
  )
}
