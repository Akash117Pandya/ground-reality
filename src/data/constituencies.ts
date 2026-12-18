import type { Constituency } from '@/types'

/**
 * Synthetic constituency records.
 *
 * All names, boundaries and figures below are fictional and exist only to
 * demonstrate the interface. They do not describe real administrative areas.
 * "Nandipur" is a fictional state used for this demonstration dataset.
 */
export const constituencies: Constituency[] = [
  {
    constituency_id: 'CP-001',
    constituency_name: 'Nandipur East',
    state: 'Nandipur',
    district: 'Bhavanipur',
    constituency_code: 'NDP-PC-001',
    boundary_reference: 'sim://boundaries/ndp-pc-001.geojson',
    level: 'parliamentary',
    centroid: { latitude: 23.2148, longitude: 79.1231 },
    population_estimate: 1842000,
    ward_count: 42,
    data_provenance: 'simulated',
  },
  {
    constituency_id: 'CP-002',
    constituency_name: 'Nandipur West',
    state: 'Nandipur',
    district: 'Bhavanipur',
    constituency_code: 'NDP-PC-002',
    boundary_reference: 'sim://boundaries/ndp-pc-002.geojson',
    level: 'parliamentary',
    centroid: { latitude: 23.1892, longitude: 78.9416 },
    population_estimate: 1658000,
    ward_count: 38,
    data_provenance: 'simulated',
  },
  {
    constituency_id: 'CP-003',
    constituency_name: 'Kesarpur Rural',
    state: 'Nandipur',
    district: 'Kesarpur',
    constituency_code: 'NDP-PC-003',
    boundary_reference: 'sim://boundaries/ndp-pc-003.geojson',
    level: 'parliamentary',
    centroid: { latitude: 22.8417, longitude: 79.4582 },
    population_estimate: 1214000,
    ward_count: 31,
    data_provenance: 'simulated',
  },
  {
    constituency_id: 'CP-004',
    constituency_name: 'Maroda City',
    state: 'Nandipur',
    district: 'Maroda',
    constituency_code: 'NDP-PC-004',
    boundary_reference: 'sim://boundaries/ndp-pc-004.geojson',
    level: 'parliamentary',
    centroid: { latitude: 23.5263, longitude: 79.8824 },
    population_estimate: 2093000,
    ward_count: 56,
    data_provenance: 'simulated',
  },
  {
    constituency_id: 'CP-005',
    constituency_name: 'Devgarh Hills',
    state: 'Nandipur',
    district: 'Devgarh',
    constituency_code: 'NDP-PC-005',
    boundary_reference: 'sim://boundaries/ndp-pc-005.geojson',
    level: 'parliamentary',
    centroid: { latitude: 22.4112, longitude: 78.6309 },
    population_estimate: 968000,
    ward_count: 24,
    data_provenance: 'simulated',
  },
]

export const defaultConstituencyId = 'CP-001'

export function findConstituency(id: string): Constituency | undefined {
  return constituencies.find((item) => item.constituency_id === id)
}

export const districts = Array.from(new Set(constituencies.map((item) => item.district)))
