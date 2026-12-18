import { issues, constituencies } from '@/data'
import { SIMULATED_NOW_ISO } from '@/data/activity'
import { filterByRange, filterByConstituency, rankIssues, computeCategoryDistribution } from '@/utils/dashboardMetrics'
import type { ActivityRecord, IssueCategory } from '@/types'

export type AgentId = 'news' | 'social' | 'complaint' | 'issue' | 'geographic' | 'synthesis'

export type AgentStatus = 'idle' | 'queued' | 'running' | 'completed' | 'failed' | 'paused'

export type ScheduleFrequency = 'manual' | '15m' | '1h' | 'daily' | 'weekly'

export interface AgentDefinition {
  id: AgentId
  name: string
  description: string
  responsibilities: string[]
  supportedSources: string[]
  taskType: string
}

export interface AgentTask {
  task_id: string
  agent_id: AgentId
  constituency_id: string
  task_type: string
  status: AgentStatus
  records_processed: number
  started_at: string
  completed_at?: string
  execution_duration?: number
}

export interface AgentExecution {
  execution_id: string
  agent_id: AgentId
  task_id: string
  status: 'completed' | 'failed'
  records_processed: number
  started_at: string
  completed_at: string
  duration_ms: number
  output_refs: string[]
  error_message?: string
}

export interface AgentInsight {
  insight_id: string
  agent_id: AgentId
  constituency_id: string
  issue_category?: IssueCategory
  headline: string
  description: string
  confidence_score: number
  supporting_record_ids: string[]
  generated_at: string
}

export interface AgentSchedule {
  schedule_id: string
  agent_id: AgentId
  frequency: ScheduleFrequency
  enabled: boolean
  next_execution: string | null
}

export interface WorkflowStage {
  stage_id: string
  stage_name: string
  responsible_agent_id: AgentId | null
  status: AgentStatus
  records_processed: number
  duration_ms: number | null
  order: number
}

export interface ActivityEvent {
  event_id: string
  timestamp: string
  agent_id: AgentId | 'orchestrator'
  action: string
  status: AgentStatus | 'info'
  task_id: string
}

export const AGENT_DEFINITIONS: AgentDefinition[] = [
  {
    id: 'news',
    name: 'News Monitoring Agent',
    description: 'Reviews local news records and turns them into issue observations.',
    responsibilities: [
      'Analyze local news records.',
      'Identify relevant public problems.',
      'Extract issue categories.',
      'Identify mentioned locations.',
      'Detect recurring topics.',
      'Generate news-based observations.',
    ],
    supportedSources: ['News records', 'Issue metadata'],
    taskType: 'news_analysis',
  },
  {
    id: 'social',
    name: 'Social Listening Agent',
    description: 'Reviews public discussion records and recurring concerns.',
    responsibilities: [
      'Analyze public social media discussions.',
      'Identify recurring concerns.',
      'Classify discussion topics.',
      'Analyze discussion volume.',
      'Extract location references.',
      'Identify unusual increases in discussion activity.',
    ],
    supportedSources: ['Social discussion records', 'Issue metadata'],
    taskType: 'social_listening',
  },
  {
    id: 'complaint',
    name: 'Complaint Analysis Agent',
    description: 'Reviews citizen complaints and their resolution state.',
    responsibilities: [
      'Analyze citizen complaints.',
      'Categorize grievances.',
      'Identify repeated complaints.',
      'Track complaint statuses.',
      'Calculate complaint distribution.',
      'Identify unresolved issues.',
    ],
    supportedSources: ['Complaint portal records', 'Citizen feedback'],
    taskType: 'complaint_analysis',
  },
  {
    id: 'issue',
    name: 'Issue Detection Agent',
    description: 'Combines source records into issue clusters and duplicate candidates.',
    responsibilities: [
      'Combine relevant records from different sources.',
      'Identify similar reports.',
      'Detect potential duplicates.',
      'Classify issues.',
      'Create issue clusters.',
      'Identify emerging problems.',
    ],
    supportedSources: ['News records', 'Social records', 'Complaint records'],
    taskType: 'issue_detection',
  },
  {
    id: 'geographic',
    name: 'Geographic Intelligence Agent',
    description: 'Associates records with places and identifies location clusters.',
    responsibilities: [
      'Extract available geographic information.',
      'Associate records with geographic entities.',
      'Identify location clusters.',
      'Analyze issue distribution.',
      'Identify geographic hotspots.',
      'Generate location-based summaries.',
    ],
    supportedSources: ['Activity records', 'Constituency geography'],
    taskType: 'geographic_analysis',
  },
  {
    id: 'synthesis',
    name: 'Intelligence Synthesis Agent',
    description: 'Consolidates findings into evidence-backed priorities.',
    responsibilities: [
      'Consolidate findings from other agents.',
      'Identify leading constituency issues.',
      'Compare reporting activity.',
      'Generate evidence-backed intelligence summaries.',
      'Highlight emerging concerns.',
      'Produce actionable investigation priorities.',
    ],
    supportedSources: ['Agent outputs', 'Issue clusters'],
    taskType: 'intelligence_synthesis',
  },
]

export const WORKFLOW_STAGES: Omit<WorkflowStage, 'status' | 'records_processed' | 'duration_ms'>[] = [
  { stage_id: 'collection', stage_name: 'Data Source Collection', responsible_agent_id: null, order: 1 },
  { stage_id: 'news', stage_name: 'News Analysis', responsible_agent_id: 'news', order: 2 },
  { stage_id: 'social', stage_name: 'Social Listening', responsible_agent_id: 'social', order: 3 },
  { stage_id: 'complaint', stage_name: 'Complaint Analysis', responsible_agent_id: 'complaint', order: 4 },
  { stage_id: 'issue', stage_name: 'Issue Classification and Clustering', responsible_agent_id: 'issue', order: 5 },
  { stage_id: 'geographic', stage_name: 'Geographic Analysis', responsible_agent_id: 'geographic', order: 6 },
  { stage_id: 'synthesis', stage_name: 'Intelligence Synthesis', responsible_agent_id: 'synthesis', order: 7 },
  { stage_id: 'report', stage_name: 'Final Intelligence Report', responsible_agent_id: 'synthesis', order: 8 },
]

export function contextRecords(
  records: ActivityRecord[],
  constituencyId: string,
  range: { startKey: string; endKey: string },
): ActivityRecord[] {
  const byConstituency = filterByConstituency(records, constituencyId)
  return filterByRange(byConstituency, { ...range, days: 1, label: '' } as never)
}

export function recentRecordIds(records: ActivityRecord[], limit = 4): string[] {
  return records
    .slice()
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit)
    .map((record) => record.record_id)
}

export function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .filter((token) => token.length > 2),
  )
}

function jaccard(a: Set<string>, b: Set<string>): number {
  const intersection = Array.from(a).filter((token) => b.has(token)).length
  const union = new Set([...a, ...b]).size
  return union === 0 ? 0 : intersection / union
}

export function countPotentialDuplicates(records: ActivityRecord[]): number {
  const issueIds = Array.from(new Set(records.map((record) => record.issue_id)))
  const issueMap = new Map(issues.map((issue) => [issue.issue_id, issue]))
  let count = 0
  for (let i = 0; i < issueIds.length; i += 1) {
    for (let j = i + 1; j < issueIds.length; j += 1) {
      const left = issueMap.get(issueIds[i])
      const right = issueMap.get(issueIds[j])
      if (!left || !right || left.issue_category !== right.issue_category) continue
      const score = jaccard(tokens(left.issue_title + ' ' + left.description), tokens(right.issue_title + ' ' + right.description))
      if (score >= 0.2) count += 1
    }
  }
  return count
}

export function topCategory(records: ActivityRecord[]): IssueCategory | null {
  const distribution = computeCategoryDistribution(records)
  return distribution[0]?.category ?? null
}

export function topWard(records: ActivityRecord[]): string {
  const counts = new Map<string, number>()
  for (const record of records) counts.set(record.ward, (counts.get(record.ward) ?? 0) + 1)
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'No ward'
}

export function agentName(id: AgentId | 'orchestrator'): string {
  if (id === 'orchestrator') return 'Constituency Intelligence Orchestrator'
  return AGENT_DEFINITIONS.find((agent) => agent.id === id)?.name ?? id
}

export function nextScheduleDate(frequency: ScheduleFrequency, baseIso: string): string | null {
  const base = new Date(baseIso)
  switch (frequency) {
    case '15m':
      base.setMinutes(base.getMinutes() + 15)
      return base.toISOString()
    case '1h':
      base.setHours(base.getHours() + 1)
      return base.toISOString()
    case 'daily':
      base.setDate(base.getDate() + 1)
      return base.toISOString()
    case 'weekly':
      base.setDate(base.getDate() + 7)
      return base.toISOString()
    default:
      return null
  }
}

export interface AgentRunResult {
  recordsProcessed: number
  durationMs: number
  insights: AgentInsight[]
  taskType: string
  warnings: string[]
}

export function runAgentSimulation(
  agentId: AgentId,
  records: ActivityRecord[],
  constituencyId: string,
): AgentRunResult {
  const constituencyName =
    constituencies.find((item) => item.constituency_id === constituencyId)?.constituency_name ??
    'All Constituencies'
  const taskType = AGENT_DEFINITIONS.find((agent) => agent.id === agentId)?.taskType ?? 'analysis'
  const warnings: string[] = records.length === 0
    ? [`${agentName(agentId)}: no records in the selected scope (simulated data quality warning).`]
    : []

  const durationMs = Math.min(1800, 450 + records.length * 3)
  const generatedAt = SIMULATED_NOW_ISO
  const ids = recentRecordIds(records, 4)

  if (agentId === 'news') {
    const category = topCategory(records)
    return {
      recordsProcessed: records.length,
      durationMs,
      taskType,
      warnings,
      insights: [
        {
          insight_id: `INS-news-${records.length}-${constituencyId || 'all'}`,
          agent_id: agentId,
          constituency_id: constituencyId,
          issue_category: category ?? undefined,
          headline: `${category ?? 'No category'} leads the ${records.length} news records in scope.`,
          description: `News Monitoring Agent reviewed ${records.length} news records for ${constituencyName}. ${category ?? 'No category'} is the most frequently mentioned issue category in this period.`,
          confidence_score: records.length > 0 ? 0.82 : 0.5,
          supporting_record_ids: ids,
          generated_at: generatedAt,
        },
      ],
    }
  }

  if (agentId === 'social') {
    const category = topCategory(records)
    return {
      recordsProcessed: records.length,
      durationMs,
      taskType,
      warnings,
      insights: [
        {
          insight_id: `INS-social-${records.length}-${constituencyId || 'all'}`,
          agent_id: agentId,
          constituency_id: constituencyId,
          issue_category: category ?? undefined,
          headline: `Social listening found ${records.length} discussion records; ${category ?? 'no category'} is the leading topic.`,
          description: `Social Listening Agent reviewed ${records.length} public discussion records for ${constituencyName}. Activity is concentrated in ${topWard(records)}.`,
          confidence_score: records.length > 0 ? 0.78 : 0.5,
          supporting_record_ids: ids,
          generated_at: generatedAt,
        },
      ],
    }
  }

  if (agentId === 'complaint') {
    const unresolved = records.filter((record) => record.resolution_status !== 'resolved').length
    const category = topCategory(records)
    return {
      recordsProcessed: records.length,
      durationMs,
      taskType,
      warnings,
      insights: [
        {
          insight_id: `INS-complaint-${records.length}-${constituencyId || 'all'}`,
          agent_id: agentId,
          constituency_id: constituencyId,
          issue_category: category ?? undefined,
          headline: `${unresolved} of ${records.length} complaint records remain unresolved.`,
          description: `Complaint Analysis Agent reviewed ${records.length} complaint and citizen-feedback records for ${constituencyName}. ${unresolved} records still need follow-up.`,
          confidence_score: records.length > 0 ? 0.8 : 0.5,
          supporting_record_ids: ids,
          generated_at: generatedAt,
        },
      ],
    }
  }

  if (agentId === 'issue') {
    const unique = new Set(records.map((record) => record.issue_id)).size
    const duplicates = countPotentialDuplicates(records)
    const category = topCategory(records)
    return {
      recordsProcessed: records.length,
      durationMs,
      taskType,
      warnings,
      insights: [
        {
          insight_id: `INS-issue-${records.length}-${constituencyId || 'all'}`,
          agent_id: agentId,
          constituency_id: constituencyId,
          issue_category: category ?? undefined,
          headline: `Issue Detection grouped ${records.length} records into ${unique} issue clusters.`,
          description: `Issue Detection Agent identified ${unique} unique issue clusters and ${duplicates} potential duplicate groups from ${records.length} records for ${constituencyName}.`,
          confidence_score: records.length > 0 ? 0.84 : 0.5,
          supporting_record_ids: ids,
          generated_at: generatedAt,
        },
      ],
    }
  }

  if (agentId === 'geographic') {
    const ward = topWard(records)
    const category = topCategory(records)
    return {
      recordsProcessed: records.length,
      durationMs,
      taskType,
      warnings,
      insights: [
        {
          insight_id: `INS-geographic-${records.length}-${constituencyId || 'all'}`,
          agent_id: agentId,
          constituency_id: constituencyId,
          issue_category: category ?? undefined,
          headline: `Geographic Intelligence found the highest concentration in ${ward}.`,
          description: `Geographic Intelligence Agent associated ${records.length} records with places for ${constituencyName}. The leading issue category is ${category ?? 'not available'}.`,
          confidence_score: records.length > 0 ? 0.81 : 0.5,
          supporting_record_ids: ids,
          generated_at: generatedAt,
        },
      ],
    }
  }

  const ranked = rankIssues(records).slice(0, 3)
  const titles = ranked.map((issue) => issue.title).join('; ')
  const category = topCategory(records)
  return {
    recordsProcessed: records.length,
    durationMs,
    taskType,
    warnings,
    insights: [
      {
        insight_id: `INS-synthesis-${records.length}-${constituencyId || 'all'}`,
        agent_id: agentId,
        constituency_id: constituencyId,
        issue_category: category ?? undefined,
        headline: `Intelligence Synthesis identified ${ranked.length} priority issues for investigation.`,
        description: `Intelligence Synthesis Agent consolidated the available findings for ${constituencyName}. Priority issues: ${titles || 'none in scope'}.`,
        confidence_score: records.length > 0 ? 0.86 : 0.5,
        supporting_record_ids: ids,
        generated_at: generatedAt,
      },
    ],
  }
}