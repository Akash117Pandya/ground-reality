import type { GeographicEntity, GeographicType } from '@/types'
import { constituencies } from './constituencies'
import { issues } from './issues'

/**
 * Fictional demonstration geography.
 *
 * The hierarchy is Country → State → District → Assembly Constituency → Ward
 * → Locality. Every id is stable and every parent link is valid. No entity
 * describes a real administrative area or electoral boundary.
 */

export const GEO_COUNTRY_ID = 'geo-country-in-demo'
export const GEO_STATE_ID = 'geo-state-nandipur'

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function hash(value: string): number {
  let result = 0
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0
  }
  return result
}

function averageCoords(points: { latitude: number; longitude: number }[]) {
  if (points.length === 0) return { latitude: 22.9, longitude: 79.2 }
  return {
    latitude:
      Math.round(
        (points.reduce((sum, point) => sum + point.latitude, 0) / points.length) * 1_000_000,
      ) / 1_000_000,
    longitude:
      Math.round(
        (points.reduce((sum, point) => sum + point.longitude, 0) / points.length) * 1_000_000,
      ) / 1_000_000,
  }
}

const entities: GeographicEntity[] = []

const statePoints = constituencies.map((item) => item.centroid)
const stateCenter = averageCoords(statePoints)

entities.push({
  geographic_id: GEO_COUNTRY_ID,
  geographic_name: 'India (fictional demonstration)',
  geographic_type: 'country',
  parent_geographic_id: null,
  latitude: stateCenter.latitude,
  longitude: stateCenter.longitude,
  data_provenance: 'simulated',
})

entities.push({
  geographic_id: GEO_STATE_ID,
  geographic_name: 'Nandipur',
  geographic_type: 'state',
  parent_geographic_id: GEO_COUNTRY_ID,
  latitude: stateCenter.latitude,
  longitude: stateCenter.longitude,
  data_provenance: 'simulated',
})

const districtIds = new Map<string, string>()
for (const constituency of constituencies) {
  if (!districtIds.has(constituency.district)) {
    const id = `geo-district-${slug(constituency.district)}`
    districtIds.set(constituency.district, id)
    const members = constituencies.filter((item) => item.district === constituency.district)
    const center = averageCoords(members.map((item) => item.centroid))
    entities.push({
      geographic_id: id,
      geographic_name: constituency.district,
      geographic_type: 'district',
      parent_geographic_id: GEO_STATE_ID,
      latitude: center.latitude,
      longitude: center.longitude,
      data_provenance: 'simulated',
    })
  }
}

const constituencyGeoIds = new Map<string, string>()
for (const constituency of constituencies) {
  const id = `geo-ac-${constituency.constituency_id}`
  constituencyGeoIds.set(constituency.constituency_id, id)
  entities.push({
    geographic_id: id,
    geographic_name: constituency.constituency_name,
    geographic_type: 'assembly_constituency',
    parent_geographic_id: districtIds.get(constituency.district)!,
    latitude: constituency.centroid.latitude,
    longitude: constituency.centroid.longitude,
    constituency_id: constituency.constituency_id,
    data_provenance: 'simulated',
  })
}

const localityNames = [
  'Old Bazaar',
  'Canal Colony',
  'Market Quarter',
  'Station Lane',
  'Riverside Block',
  'School Road',
  'Hill View',
  'Green Park',
  'Sector Four',
  'Bus Stand Area',
  'Nehru Nagar',
  'Gandhi Colony',
]

const wardIds = new Map<string, string>()
const localityIds = new Map<string, string>()

for (const constituency of constituencies) {
  const constituencyIssues = issues.filter(
    (issue) => issue.constituency_id === constituency.constituency_id,
  )
  const wardNames = Array.from(new Set(constituencyIssues.map((issue) => issue.ward))).sort()

  for (const ward of wardNames) {
    const wardIssues = constituencyIssues.filter((issue) => issue.ward === ward)
    const center = averageCoords(wardIssues)
    const wardKey = `${constituency.constituency_id}|${ward}`
    const wardId = `geo-ward-${constituency.constituency_id}-${slug(ward)}`
    wardIds.set(wardKey, wardId)

    entities.push({
      geographic_id: wardId,
      geographic_name: ward,
      geographic_type: 'ward',
      parent_geographic_id: constituencyGeoIds.get(constituency.constituency_id)!,
      latitude: center.latitude,
      longitude: center.longitude,
      constituency_id: constituency.constituency_id,
      ward_name: ward,
      data_provenance: 'simulated',
    })

    const seed = hash(wardId)
    for (let index = 0; index < 2; index += 1) {
      const nameIndex = (seed + index * 5) % localityNames.length
      const secondIndex = (nameIndex + 7) % localityNames.length
      const baseName = localityNames[index === 0 ? nameIndex : secondIndex]
      const direction = index === 0 ? 'North' : 'South'
      const localityId = `geo-loc-${constituency.constituency_id}-${slug(ward)}-${index + 1}`
      localityIds.set(`${wardKey}|${index}`, localityId)

      entities.push({
        geographic_id: localityId,
        geographic_name: `${baseName} ${direction}`,
        geographic_type: 'locality',
        parent_geographic_id: wardId,
        latitude: Math.round((center.latitude + (index === 0 ? 0.006 : -0.006)) * 1_000_000) / 1_000_000,
        longitude:
          Math.round(
            (center.longitude + ((seed % 2 === 0 ? 1 : -1) * (index === 0 ? 0.007 : -0.007))) *
              1_000_000,
          ) / 1_000_000,
        constituency_id: constituency.constituency_id,
        ward_name: ward,
        locality_index: index,
        data_provenance: 'simulated',
      })
    }
  }
}

export const geographicEntities: GeographicEntity[] = entities

export const geographicById = new Map(
  geographicEntities.map((entity) => [entity.geographic_id, entity]),
)

export const geographicByConstituency = new Map(
  geographicEntities
    .filter((entity) => entity.geographic_type === 'assembly_constituency')
    .map((entity) => [entity.constituency_id!, entity]),
)

export function childrenOf(geographicId: string): GeographicEntity[] {
  return geographicEntities.filter((entity) => entity.parent_geographic_id === geographicId)
}

export function childrenOfType(
  geographicId: string | null,
  type: GeographicType,
): GeographicEntity[] {
  if (!geographicId) return []
  return childrenOf(geographicId).filter((entity) => entity.geographic_type === type)
}

export function ancestorsOf(geographicId: string): GeographicEntity[] {
  const chain: GeographicEntity[] = []
  let current = geographicById.get(geographicId)
  while (current) {
    chain.unshift(current)
    current = current.parent_geographic_id
      ? geographicById.get(current.parent_geographic_id)
      : undefined
  }
  return chain
}

export function geographicPathLabel(geographicId: string): string {
  return ancestorsOf(geographicId)
    .map((entity) => entity.geographic_name)
    .join(' → ')
}

export function descendantIds(geographicId: string): string[] {
  const result: string[] = [geographicId]
  let index = 0
  while (index < result.length) {
    const parent = result[index]
    for (const child of childrenOf(parent)) result.push(child.geographic_id)
    index += 1
  }
  return result
}

export function isWithin(geographicId: string, ancestorId: string): boolean {
  return descendantIds(ancestorId).includes(geographicId)
}

export function constituencyEntityId(constituencyId: string): string | undefined {
  return constituencyGeoIds.get(constituencyId)
}

export function wardEntityId(constituencyId: string, ward: string): string | undefined {
  return wardIds.get(`${constituencyId}|${ward}`)
}

export function localityEntityId(
  constituencyId: string,
  ward: string,
  index: number,
): string | undefined {
  return localityIds.get(`${constituencyId}|${ward}|${index}`)
}

/** Deterministic locality assignment for a raw activity record. */
export function recordLocalityId(record: {
  record_id: string
  constituency_id: string
  ward: string
}): string | undefined {
  return localityEntityId(
    record.constituency_id,
    record.ward,
    hash(record.record_id) % 2,
  )
}

export const WARD_OPTIONS = geographicEntities.filter(
  (entity) => entity.geographic_type === 'ward',
)
