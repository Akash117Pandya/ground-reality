import { describe, expect, it } from 'vitest'
import {
  DEFAULT_MATCH_WEIGHTS,
  MATCH_THRESHOLDS,
  categorySimilarity,
  descriptionSimilarity,
  findDuplicateCandidates,
  geographicMatch,
  temporalSimilarity,
} from './duplicateEngine'
import type { ReportIssueCluster, ReportLocation } from '@/types/reporting'

const LOCATION_A: ReportLocation = {
  state: 'Maharashtra',
  district: 'Pune',
  city: 'Pune',
  assembly_constituency: 'Shivajinagar',
  ward: 'Ward 03',
  locality: 'Locality A',
}

const LOCATION_B: ReportLocation = {
  ...LOCATION_A,
  assembly_constituency: 'Kothrud',
  ward: 'Ward 12',
  locality: 'Locality B',
}

const NOW = '2026-12-13T10:00:00.000Z'

function cluster(overrides: Partial<ReportIssueCluster> = {}): ReportIssueCluster {
  return {
    issue_id: 'ISS-2026-0001',
    issue_title: 'Water supply unavailable in Ward 03 for three days',
    category: 'Water Supply',
    location: LOCATION_A,
    geographic_precision: 'locality',
    first_reported_at: '2026-11-25T04:30:00.000Z',
    latest_reported_at: '2026-12-12T04:30:00.000Z',
    total_linked_reports: 3,
    distinct_reporting_periods: 2,
    severity_score: 62,
    current_status: 'open',
    created_by: 'seed',
    linked_report_ids: ['RPT-2026-000001', 'RPT-2026-000002', 'RPT-2026-000003'],
    ...overrides,
  }
}

describe('weights and similarity helpers', () => {
  it('keeps the configured weights at 100 percent', () => {
    const total =
      DEFAULT_MATCH_WEIGHTS.geographic +
      DEFAULT_MATCH_WEIGHTS.category +
      DEFAULT_MATCH_WEIGHTS.description +
      DEFAULT_MATCH_WEIGHTS.temporal
    expect(total).toBe(100)
  })

  it('scores related wording higher than unrelated wording', () => {
    const close = descriptionSimilarity(
      'No water has been coming to our area for the last three days',
      'Water supply unavailable in the area for three days',
    )
    const far = descriptionSimilarity(
      'No water has been coming to our area for the last three days',
      'The streetlight outside the school is broken',
    )
    expect(close).toBeGreaterThan(far)
    expect(far).toBeLessThan(0.12)
  })

  it('treats the same category as compatible and water versus electricity as unrelated', () => {
    expect(categorySimilarity('Water Supply', 'Water Supply')).toBe(1)
    expect(categorySimilarity('Water Supply', 'Sanitation and Drainage')).toBe(0.6)
    expect(categorySimilarity('Water Supply', 'Electricity')).toBe(0)
  })

  it('uses the most precise shared geography', () => {
    expect(geographicMatch(LOCATION_A, LOCATION_A)).toEqual({ score: 100, level: 'locality' })
    expect(geographicMatch(LOCATION_A, { ...LOCATION_A, locality: '', ward: '' }).level).toBe('city')
    expect(geographicMatch(LOCATION_A, { ...LOCATION_A, locality: '', ward: '', city: '', assembly_constituency: 'Kothrud' }).level).toBe('district')
    expect(geographicMatch(LOCATION_A, LOCATION_B).level).toBe('district')
    expect(geographicMatch(LOCATION_A, { ...LOCATION_A, state: 'Delhi' }).level).toBe('none')
  })

  it('reduces temporal score as reports age but never reaches zero for a known date', () => {
    expect(temporalSimilarity('2026-12-12T10:00:00.000Z', NOW)).toBe(100)
    expect(temporalSimilarity('2026-11-20T10:00:00.000Z', NOW)).toBe(60)
    expect(temporalSimilarity('2025-01-01T10:00:00.000Z', NOW)).toBe(10)
  })
})

describe('duplicate detection scenarios', () => {
  it('scenario 1: recognises the same water problem in the same locality', () => {
    const candidates = findDuplicateCandidates(
      {
        issue_category: 'Water Supply',
        description: 'No water has been coming to our area for the last three days.',
        location: LOCATION_A,
        submitted_at: NOW,
      },
      [cluster()],
    )
    expect(candidates).toHaveLength(1)
    expect(candidates[0].score).toBeGreaterThanOrEqual(MATCH_THRESHOLDS.strong)
    expect(candidates[0].level).toBe('locality')
    expect(candidates[0].breakdown.geographic).toBe(35)
    expect(candidates[0].breakdown.category).toBe(20)
  })

  it('scenario 2: does not merge roads in two localities of one district', () => {
    const roadCluster = cluster({
      issue_id: 'ISS-2026-0002',
      issue_title: 'Damaged road surface in Locality A',
      category: 'Roads and Potholes',
      location: LOCATION_A,
    })
    const candidates = findDuplicateCandidates(
      {
        issue_category: 'Roads and Potholes',
        description: 'The road in Locality B has deep potholes and damaged surface.',
        location: LOCATION_B,
        submitted_at: NOW,
      },
      [roadCluster],
    )
    expect(candidates[0].score).toBeLessThan(MATCH_THRESHOLDS.possible)
    expect(candidates[0].label).toBe('Insufficient evidence')
  })

  it('scenario 3: does not merge electricity with water at the same ward', () => {
    const candidates = findDuplicateCandidates(
      {
        issue_category: 'Electricity',
        description: 'Power supply has failed every evening in Ward 03 for four days.',
        location: LOCATION_A,
        submitted_at: NOW,
      },
      [cluster()],
    )
    expect(candidates[0].breakdown.category).toBe(0)
    expect(candidates[0].score).toBeLessThan(MATCH_THRESHOLDS.possible)
  })

  it('scenario 4: keeps a different water problem in the same area separate', () => {
    const candidates = findDuplicateCandidates(
      {
        issue_category: 'Water Supply',
        description: 'Drinking water has an unusual smell and a strange colour since yesterday.',
        location: LOCATION_A,
        submitted_at: NOW,
      },
      [cluster()],
    )
    expect(candidates[0].score).toBeLessThan(MATCH_THRESHOLDS.possible)
    expect(candidates[0].reasons.join(' ')).toMatch(/few meaningful words/)
  })

  it('scenario 6: flags an unclear match for manual review instead of linking', () => {
    const candidates = findDuplicateCandidates(
      {
        issue_category: 'Water Supply',
        description: 'Something is wrong with the water here. Please check.',
        location: { ...LOCATION_A, locality: '', ward: '' },
        submitted_at: NOW,
      },
      [cluster()],
    )
    expect(candidates[0].score).toBeLessThan(MATCH_THRESHOLDS.possible)
    expect(candidates[0].requiresManualReview).toBe(true)
  })

  it('does not use severity or report count to boost the score', () => {
    const base = findDuplicateCandidates(
      {
        issue_category: 'Water Supply',
        description: 'No water has been coming to our area for the last three days.',
        location: LOCATION_A,
        submitted_at: NOW,
      },
      [cluster()],
    )[0]
    const boosted = findDuplicateCandidates(
      {
        issue_category: 'Water Supply',
        description: 'No water has been coming to our area for the last three days.',
        location: LOCATION_A,
        submitted_at: NOW,
      },
      [cluster({ total_linked_reports: 400, severity_score: 100 })],
    )[0]
    expect(boosted.score).toBe(base.score)
  })
})
