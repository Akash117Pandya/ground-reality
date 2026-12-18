import type { AIInsight } from '@/types'

/**
 * Synthetic AI insights. These are generated demonstration outputs from a
 * simulated model. They are not verified findings.
 */
export const aiInsights: AIInsight[] = [
  {
    insight_id: 'INS-7001',
    constituency_id: 'CP-001',
    insight_type: 'emerging_issue',
    summary:
      'Water supply complaints in Ward 12 and Ward 14 rose 34% in the last 14 days. Supply duration is the main theme.',
    confidence_score: 0.87,
    supporting_record_ids: ['ISS-1001', 'RPT-8802', 'RPT-8820', 'NEWS-4402'],
    generated_at: '2026-12-11T22:10:00+05:30',
  },
  {
    insight_id: 'INS-7002',
    constituency_id: 'CP-001',
    insight_type: 'duplicate_cluster',
    summary:
      '41 road complaints on Market Road describe the same 1.8 km stretch and need one combined work order.',
    confidence_score: 0.92,
    supporting_record_ids: ['ISS-1002', 'RPT-8801', 'RPT-8819', 'NEWS-4401'],
    generated_at: '2026-12-12T07:55:00+05:30',
  },
  {
    insight_id: 'INS-7003',
    constituency_id: 'CP-002',
    insight_type: 'trend',
    summary:
      'Power-cut reports in Ward 03 follow a repeating evening pattern. Peak load is the likely cause.',
    confidence_score: 0.78,
    supporting_record_ids: ['ISS-1005', 'RPT-8805', 'RPT-8821'],
    generated_at: '2026-12-11T21:30:00+05:30',
  },
  {
    insight_id: 'INS-7004',
    constituency_id: 'CP-003',
    insight_type: 'anomaly',
    summary:
      'Water supply complaints from Rampur are 3.1 times the block average. Four borewells are inactive.',
    confidence_score: 0.84,
    supporting_record_ids: ['ISS-1009', 'RPT-8809', 'RPT-8822', 'NEWS-4407'],
    generated_at: '2026-12-12T06:55:00+05:30',
  },
  {
    insight_id: 'INS-7005',
    constituency_id: 'CP-004',
    insight_type: 'emerging_issue',
    summary:
      'Traffic complaints near the central market doubled after the parking bay trial began.',
    confidence_score: 0.81,
    supporting_record_ids: ['ISS-1013', 'RPT-8813', 'RPT-8823', 'NEWS-4410'],
    generated_at: '2026-12-11T20:40:00+05:30',
  },
  {
    insight_id: 'INS-7006',
    constituency_id: 'CP-005',
    insight_type: 'summary',
    summary:
      'Road access and health travel time are the two concerns that repeat in most Devgarh Hills reports.',
    confidence_score: 0.73,
    supporting_record_ids: ['ISS-1017', 'ISS-1018', 'RPT-8817', 'RPT-8824'],
    generated_at: '2026-12-10T18:00:00+05:30',
  },
]

export function insightsForConstituency(constituencyId: string): AIInsight[] {
  return aiInsights.filter((insight) => insight.constituency_id === constituencyId)
}
