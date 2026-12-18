import type {
  CitizenSubmission,
  ReportCategory,
  ReportIssueCluster,
  ReportLocation,
  ReportingState,
} from '@/types/reporting'
import { locationPrecision } from '@/types/reporting'
import { makeReference, makeReportId } from './reducer'

function daysAgo(days: number, hour = 9): string {
  const date = new Date()
  date.setHours(hour, 15, 0, 0)
  date.setDate(date.getDate() - days)
  return date.toISOString()
}

interface SeedCluster {
  issueId: string
  category: ReportCategory
  title: string
  location: ReportLocation
  firstDaysAgo: number
  latestDaysAgo: number
  status: ReportIssueCluster['current_status']
  severity: number
  descriptions: string[]
}

const SEED_LOCATION_A: ReportLocation = {
  state: 'Maharashtra',
  district: 'Pune',
  city: 'Pune',
  assembly_constituency: 'Shivajinagar',
  ward: 'Ward 03',
  locality: 'Locality A',
}

const SEED_LOCATION_B: ReportLocation = {
  state: 'Maharashtra',
  district: 'Pune',
  city: 'Pune',
  assembly_constituency: 'Kothrud',
  ward: 'Ward 12',
  locality: 'Locality B',
}

const SEED_LOCATION_C: ReportLocation = {
  state: 'Delhi',
  district: 'New Delhi',
  city: 'New Delhi',
  assembly_constituency: 'Karol Bagh',
  ward: 'Ward 08',
  locality: 'Block C',
}

const SEED_CLUSTERS: SeedCluster[] = [
  {
    issueId: 'ISS-2026-0001',
    category: 'Water Supply',
    title: 'Water supply unavailable in Ward 03 for three days',
    location: SEED_LOCATION_A,
    firstDaysAgo: 18,
    latestDaysAgo: 2,
    status: 'open',
    severity: 62,
    descriptions: [
      'No water has reached our homes in Ward 03 for the last three days. Taps are dry in the morning and evening.',
      'Piped water supply stopped three days ago in Locality A. Families are buying water from tankers.',
      'Our lane in Ward 03 has had no water since Monday. The pipeline pressure is very low.',
    ],
  },
  {
    issueId: 'ISS-2026-0002',
    category: 'Roads and Potholes',
    title: 'Damaged road surface on Locality B main road',
    location: SEED_LOCATION_B,
    firstDaysAgo: 26,
    latestDaysAgo: 5,
    status: 'in_progress',
    severity: 48,
    descriptions: [
      'The main road in Locality B has deep potholes. Buses are avoiding the stop near the market.',
      'Road repairs were started two weeks ago but the surface is still broken near Locality B.',
    ],
  },
  {
    issueId: 'ISS-2026-0003',
    category: 'Waste Management',
    title: 'Uncollected waste near Block C market',
    location: SEED_LOCATION_C,
    firstDaysAgo: 9,
    latestDaysAgo: 1,
    status: 'open',
    severity: 35,
    descriptions: [
      'Garbage has not been collected near Block C market for four days. The bins are overflowing.',
    ],
  },
]

/** Builds the demonstration citizen-reporting state used on first load. */
export function seedReportingState(): ReportingState {
  const submissions: CitizenSubmission[] = []
  const clusters: ReportIssueCluster[] = []
  let sequence = 0

  for (const seed of SEED_CLUSTERS) {
    const reportIds: string[] = []
    const submittedDates: string[] = []
    seed.descriptions.forEach((description, index) => {
      sequence += 1
      const submittedAt = daysAgo(seed.firstDaysAgo - index * 4, 9 + index)
      const reportId = makeReportId(2026, sequence)
      reportIds.push(reportId)
      submittedDates.push(submittedAt)
      submissions.push({
        report_id: reportId,
        reference_number: makeReference(2026, sequence),
        tracking_token: String(240000 + sequence),
        issue_category: seed.category,
        description,
        location: seed.location,
        location_precision: locationPrecision(seed.location),
        landmark: '',
        submitted_at: submittedAt,
        evidence_references: [],
        anonymous_submission: true,
        contact: null,
        first_noticed: null,
        ongoing: true,
        additional_observations: '',
        verification_status: 'unverified',
        duplicate_candidate_status: index === 0 ? 'none' : 'confirmed',
        linked_issue_id: seed.issueId,
        submission_status: 'Submitted',
        source: 'seed',
      })
    })

    clusters.push({
      issue_id: seed.issueId,
      issue_title: seed.title,
      category: seed.category,
      location: seed.location,
      geographic_precision: locationPrecision(seed.location),
      first_reported_at: submittedDates[0],
      latest_reported_at: daysAgo(seed.latestDaysAgo, 17),
      total_linked_reports: reportIds.length,
      distinct_reporting_periods: new Set(submittedDates.map((value) => value.slice(0, 7))).size || 1,
      severity_score: seed.severity,
      current_status: seed.status,
      created_by: 'seed',
      linked_report_ids: reportIds,
    })
  }

  return {
    submissions,
    clusters,
    matches: [],
    audit: [
      {
        event_id: 'AUD-DEMO-1',
        timestamp: new Date().toISOString(),
        actor: 'system',
        action: 'Loaded demonstration reporting data',
        entity_type: 'report',
        entity_id: 'DEMO',
        note: 'Seeded example reports stay in this browser only.',
      },
    ],
    references_seq: sequence,
  }
}

