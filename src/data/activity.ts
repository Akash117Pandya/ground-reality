import type { ActivityRecord, ActivitySource, VerificationStatus } from '@/types'
import { constituencies } from './constituencies'
import { issues } from './issues'

/**
 * Central synthetic activity dataset for the Command Center.
 *
 * All records are deterministic: a fixed seed and a fixed simulated clock
 * produce the same data on every load. No real citizen, news or complaint
 * record is used.
 *
 * One record is one raw public mention. Several records can refer to the same
 * issue cluster through `issue_id`; deduplicated issue counts are calculated
 * from distinct issue ids, never from raw mention volume.
 */

export const SIMULATED_NOW_ISO = '2026-12-12T11:45:00+05:30'
export const SIMULATED_TODAY = '2026-12-12'
export const DEFAULT_CUSTOM_RANGE = { start: '2026-11-13', end: SIMULATED_TODAY }

const HISTORY_DAYS = 120
const SEED = 20261212

function mulberry32(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const random = mulberry32(SEED)

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** Shift a YYYY-MM-DD key without depending on the local time zone. */
export function shiftDateKey(key: string, deltaDays: number): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

const sourceWeights: { source: ActivitySource; weight: number }[] = [
  { source: 'complaint', weight: 0.44 },
  { source: 'social', weight: 0.3 },
  { source: 'news', weight: 0.12 },
  { source: 'citizen', weight: 0.14 },
]

function pickSource(): ActivitySource {
  const roll = random()
  let total = 0
  for (const item of sourceWeights) {
    total += item.weight
    if (roll <= total) return item.source
  }
  return 'complaint'
}

const sourceCopy: Record<
  ActivitySource,
  { prefix: string; observations: string[] }
> = {
  complaint: {
    prefix: 'Complaint',
    observations: [
      'The complainant asks for an inspection this week.',
      'The same problem was reported earlier in the month.',
      'Residents say the service has not improved after the last request.',
      'The complaint includes a request for a written status update.',
    ],
  },
  social: {
    prefix: 'Public discussion',
    observations: [
      'The post received several replies from local residents.',
      'The thread names the same street and ward office.',
      'Users shared photographs of the location in the replies.',
      'The discussion asks the ward office for a public response.',
    ],
  },
  news: {
    prefix: 'News mention',
    observations: [
      'The report cites residents and a ward official.',
      'The article links the concern to an ongoing local project.',
      'The outlet says it will follow the response of the local body.',
      'The report repeats a concern raised in an earlier article.',
    ],
  },
  citizen: {
    prefix: 'Citizen feedback',
    observations: [
      'The feedback asks for a time-bound repair.',
      'The resident offers to share more details with the ward office.',
      'The feedback notes that the problem affects daily travel.',
      'The resident asks for a follow-up on an earlier request.',
    ],
  },
}

const verifications: Record<ActivitySource, VerificationStatus[]> = {
  complaint: ['verified', 'verified', 'community_verified', 'unverified'],
  social: ['unverified', 'unverified', 'community_verified'],
  news: ['verified'],
  citizen: ['community_verified', 'community_verified', 'verified'],
}

const issuesByConstituency = new Map<string, typeof issues>()
for (const issue of issues) {
  const list = issuesByConstituency.get(issue.constituency_id) ?? []
  list.push(issue)
  issuesByConstituency.set(issue.constituency_id, list)
}

const constituencyWeight: Record<string, number> = {
  'CP-001': 1.2,
  'CP-002': 1.05,
  'CP-003': 0.9,
  'CP-004': 1.3,
  'CP-005': 0.75,
}

const generated: ActivityRecord[] = []
let sequence = 0

for (let dayOffset = HISTORY_DAYS - 1; dayOffset >= 0; dayOffset -= 1) {
  const dateKey = shiftDateKey(SIMULATED_TODAY, -dayOffset)
  const isToday = dayOffset === 0

  for (const constituency of constituencies) {
    const pool = issuesByConstituency.get(constituency.constituency_id) ?? []
    if (pool.length === 0) continue
    const weight = constituencyWeight[constituency.constituency_id] ?? 1
    const baseCount = 1 + Math.floor(random() * 3)
    const dayCount = Math.max(1, Math.round(baseCount * weight))

    for (let index = 0; index < dayCount; index += 1) {
      const issue = pool[Math.floor(random() * pool.length)]
      const source = pickSource()
      const hour = 7 + Math.floor(random() * (isToday ? 5 : 15))
      const minute = Math.floor(random() * 60)
      const timestamp = `${dateKey}T${pad(hour)}:${pad(minute)}:00+05:30`

      const copy = sourceCopy[source]
      const observation = copy.observations[Math.floor(random() * copy.observations.length)]
      const verificationChoices = verifications[source]
      const verification =
        verificationChoices[Math.floor(random() * verificationChoices.length)]

      let resolution: ActivityRecord['resolution_status'] = 'open'
      if (source === 'complaint' || source === 'citizen') {
        if (dayOffset > 20 && random() < 0.72) resolution = 'resolved'
        else if (dayOffset > 4) resolution = 'in_progress'
      }

      sequence += 1
      generated.push({
        record_id: `ACT-${String(sequence).padStart(4, '0')}`,
        issue_id: issue.issue_id,
        constituency_id: constituency.constituency_id,
        issue_category: issue.issue_category,
        ward: issue.ward,
        source_type: source,
        title: `${copy.prefix}: ${issue.issue_category} in ${issue.ward}`,
        description: `${issue.description} ${observation}`,
        timestamp,
        verification_status: verification,
        resolution_status: resolution,
        data_provenance: 'simulated',
      })
    }
  }
}

/** Raw public mentions, sorted from oldest to newest. */
export const activityRecords: ActivityRecord[] = generated.sort((a, b) =>
  a.timestamp.localeCompare(b.timestamp),
)

export function activityForConstituency(constituencyId: string): ActivityRecord[] {
  return activityRecords.filter((record) => record.constituency_id === constituencyId)
}
