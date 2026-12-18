import { issues, constituencies } from '@/data'

import { filterByConstituency, filterByRange } from '@/utils/dashboardMetrics'
import type { ActivityRecord, IssueCategory } from '@/types'

export type SentimentLabel = 'positive' | 'negative' | 'neutral' | 'mixed'

export interface SocialDiscussion {
  discussion_id: string
  source_id: string
  content: string
  publication_date: string
  issue_category: IssueCategory
  sentiment: SentimentLabel
  sentiment_confidence: number
  referenced_location: string
  geographic_id: string
  latitude: number
  longitude: number
  engagement_metrics: { likes: number; comments: number; shares: number }
  cluster_id: string
  analysis_status: 'analyzed'
}

export interface SocialTopic {
  topic_id: string
  topic_name: string
  keywords: string[]
  discussion_count: number
  unique_cluster_count: number
  constituency_id: string
  first_detected: string
  last_updated: string
  sentiment: Record<SentimentLabel, number>
  growth_percent: number
  recent_count: number
  baseline_count: number
  leading_location: string
}

export interface KeywordRow {
  keyword: string
  count: number
  categories: IssueCategory[]
  related: string[]
  recent_change: number
}

export interface DiscussionCluster {
  cluster_id: string
  cluster_name: string
  discussion_ids: string[]
  keywords: string[]
  leading_sentiment: SentimentLabel
  geographic_distribution: { location: string; count: number }[]
  first_detected: string
  last_updated: string
}

export interface EmergingTopic {
  topic: string
  current_volume: number
  baseline_volume: number
  percentage_change: number
  constituency_id: string
  supporting_ids: string[]
}

export interface SourceRow {
  source: string
  records: number
  clusters: number
  sentiment: Record<SentimentLabel, number>
  categories: IssueCategory[]
  reliability: string
}

export interface DuplicateCandidate {
  primary_id: string
  candidate_id: string
  similarity_score: number
  detection_reason: string
  primary_text: string
  candidate_text: string
  location_comparison: string
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'have', 'has', 'are', 'was', 'were', 'not',
  'but', 'you', 'your', 'our', 'their', 'they', 'them', 'its', 'into', 'about', 'over', 'under',
  'near', 'ward', 'road', 'area', 'issue', 'public', 'local', 'days', 'week', 'month', 'time',
])

const NEGATIVE_WORDS = new Set([
  'shortage', 'broken', 'delay', 'overflow', 'congestion', 'outage', 'blocked', 'failure', 'irregular',
  'low', 'uncollected', 'pothole', 'accident', 'damage', 'unresolved', 'no', 'not', 'stopped', 'late',
])
const POSITIVE_WORDS = new Set(['resolved', 'improved', 'thank', 'fixed', 'better', 'completed', 'good', 'great'])

export function classifySentiment(record: ActivityRecord): { label: SentimentLabel; confidence: number } {
  const text = `${record.title} ${record.description}`.toLowerCase()
  const tokens = text.split(/[^a-z]+/).filter(Boolean)
  let negative = 0
  let positive = 0
  for (const token of tokens) {
    if (NEGATIVE_WORDS.has(token)) negative += 1
    if (POSITIVE_WORDS.has(token)) positive += 1
  }
  if (record.resolution_status === 'resolved') positive += 1
  if (record.verification_status === 'rejected') negative += 1
  if (positive > 0 && negative > 0) return { label: 'mixed', confidence: 0.62 }
  if (negative > positive) return { label: 'negative', confidence: Math.min(0.94, 0.68 + negative * 0.04) }
  if (positive > negative) return { label: 'positive', confidence: Math.min(0.94, 0.66 + positive * 0.05) }
  return { label: 'neutral', confidence: 0.6 }
}

export function platformLabel(record: ActivityRecord): string {
  if (record.source_type === 'social') {
    return Number(record.record_id.replace(/\D/g, '')) % 2 === 0 ? 'Public Social Platform A' : 'Public Social Platform B'
  }
  if (record.source_type === 'citizen') return 'Community Feedback Portal'
  if (record.source_type === 'complaint') return 'Public Discussion Forum'
  return 'Citizen-Submitted Feedback'
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token))
}

function issueById(issueId: string) {
  return issues.find((issue) => issue.issue_id === issueId)
}

function engagement(record: ActivityRecord) {
  const seed = Number(record.record_id.replace(/\D/g, '')) || 1
  return {
    likes: (seed * 7) % 120,
    comments: (seed * 3) % 45,
    shares: (seed * 2) % 28,
  }
}

export function discussionRecords(
  records: ActivityRecord[],
  constituencyId: string,
  range: { startKey: string; endKey: string },
): ActivityRecord[] {
  const filtered = filterByConstituency(records, constituencyId)
  const scoped = filterByRange(filtered, { startKey: range.startKey, endKey: range.endKey, days: 1, label: '' } as never)
  return scoped.filter((record) => record.source_type === 'social')
}

export function buildDiscussions(records: ActivityRecord[]): SocialDiscussion[] {
  return records.map((record) => {
    const issue = issueById(record.issue_id)
    const sentiment = classifySentiment(record)
    return {
      discussion_id: record.record_id,
      source_id: platformLabel(record),
      content: record.description,
      publication_date: record.timestamp,
      issue_category: record.issue_category,
      sentiment: sentiment.label,
      sentiment_confidence: sentiment.confidence,
      referenced_location: record.ward,
      geographic_id: record.issue_id,
      latitude: issue?.latitude ?? 0,
      longitude: issue?.longitude ?? 0,
      engagement_metrics: engagement(record),
      cluster_id: record.issue_id,
      analysis_status: 'analyzed',
    }
  })
}

export function buildTopics(discussions: SocialDiscussion[]): SocialTopic[] {
  const groups = new Map<string, SocialDiscussion[]>()
  for (const discussion of discussions) {
    const list = groups.get(discussion.cluster_id) ?? []
    list.push(discussion)
    groups.set(discussion.cluster_id, list)
  }
  const recentStart = new Date(Date.UTC(2026, 11, 6)).toISOString().slice(0, 10)
  return Array.from(groups.entries())
    .map(([clusterId, items]) => {
      const issue = issues.find((item) => item.issue_id === clusterId)
      const sentimentCounts: Record<SentimentLabel, number> = { positive: 0, negative: 0, neutral: 0, mixed: 0 }
      for (const item of items) sentimentCounts[item.sentiment] += 1
      const recent = items.filter((item) => item.publication_date.slice(0, 10) >= recentStart).length
      const baseline = items.length - recent
      const growth = baseline === 0 ? (recent > 0 ? 100 : 0) : Math.round(((recent - baseline / 2) / Math.max(1, baseline / 2)) * 100)
      const locationCounts = new Map<string, number>()
      for (const item of items) locationCounts.set(item.referenced_location, (locationCounts.get(item.referenced_location) ?? 0) + 1)
      const leadingLocation = Array.from(locationCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Unknown'
      return {
        topic_id: clusterId,
        topic_name: issue?.issue_title ?? items[0].issue_category,
        keywords: Array.from(new Set(items.flatMap((item) => tokens(item.content)))).slice(0, 6),
        discussion_count: items.length,
        unique_cluster_count: 1,
        constituency_id: issue?.constituency_id ?? '',
        first_detected: items.reduce((min, item) => (item.publication_date < min ? item.publication_date : min), items[0].publication_date),
        last_updated: items.reduce((max, item) => (item.publication_date > max ? item.publication_date : max), items[0].publication_date),
        sentiment: sentimentCounts,
        growth_percent: growth,
        recent_count: recent,
        baseline_count: baseline,
        leading_location: leadingLocation,
      }
    })
    .sort((a, b) => b.discussion_count - a.discussion_count)
}

export function buildClusters(discussions: SocialDiscussion[]): DiscussionCluster[] {
  const groups = new Map<string, SocialDiscussion[]>()
  for (const discussion of discussions) {
    const list = groups.get(discussion.cluster_id) ?? []
    list.push(discussion)
    groups.set(discussion.cluster_id, list)
  }
  return Array.from(groups.entries()).map(([clusterId, items]) => {
    const issue = issues.find((item) => item.issue_id === clusterId)
    const sentimentCounts: Record<SentimentLabel, number> = { positive: 0, negative: 0, neutral: 0, mixed: 0 }
    for (const item of items) sentimentCounts[item.sentiment] += 1
    const leadingSentiment = (Object.entries(sentimentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'neutral') as SentimentLabel
    const locationCounts = new Map<string, number>()
    for (const item of items) locationCounts.set(item.referenced_location, (locationCounts.get(item.referenced_location) ?? 0) + 1)
    return {
      cluster_id: clusterId,
      cluster_name: issue?.issue_title ?? items[0].issue_category,
      discussion_ids: items.map((item) => item.discussion_id),
      keywords: Array.from(new Set(items.flatMap((item) => tokens(item.content)))).slice(0, 8),
      leading_sentiment: leadingSentiment,
      geographic_distribution: Array.from(locationCounts.entries()).map(([location, count]) => ({ location, count })),
      first_detected: items.reduce((min, item) => (item.publication_date < min ? item.publication_date : min), items[0].publication_date),
      last_updated: items.reduce((max, item) => (item.publication_date > max ? item.publication_date : max), items[0].publication_date),
    }
  })
}

export function buildKeywords(discussions: SocialDiscussion[]): KeywordRow[] {
  const counts = new Map<string, { count: number; categories: Set<IssueCategory> }>()
  for (const discussion of discussions) {
    for (const token of tokens(discussion.content)) {
      const row = counts.get(token) ?? { count: 0, categories: new Set<IssueCategory>() }
      row.count += 1
      row.categories.add(discussion.issue_category)
      counts.set(token, row)
    }
  }
  const top = Array.from(counts.entries())
    .map(([keyword, value]) => ({ keyword, count: value.count, categories: Array.from(value.categories) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 24)
  const topKeywords = top.map((item) => item.keyword)
  return top.map((item) => ({
    ...item,
    related: topKeywords.filter((keyword) => keyword !== item.keyword).slice(0, 3),
    recent_change: 0,
  }))
}

export function buildEmerging(discussions: SocialDiscussion[], constituencyId: string): EmergingTopic[] {
  const groups = new Map<string, SocialDiscussion[]>()
  for (const discussion of discussions) {
    const list = groups.get(discussion.cluster_id) ?? []
    list.push(discussion)
    groups.set(discussion.cluster_id, list)
  }
  const recentStart = '2026-12-06'
  return Array.from(groups.entries())
    .map(([clusterId, items]) => {
      const recent = items.filter((item) => item.publication_date.slice(0, 10) >= recentStart).length
      const baseline = items.length - recent
      const change = baseline === 0 ? (recent >= 3 ? 100 : 0) : Math.round(((recent - baseline / 2) / Math.max(1, baseline / 2)) * 100)
      const issue = issues.find((item) => item.issue_id === clusterId)
      return {
        topic: issue?.issue_title ?? items[0].issue_category,
        current_volume: recent,
        baseline_volume: baseline,
        percentage_change: change,
        constituency_id: constituencyId,
        supporting_ids: items.slice(0, 4).map((item) => item.discussion_id),
      }
    })
    .filter((item) => item.current_volume >= 3)
    .sort((a, b) => b.percentage_change - a.percentage_change)
}

export function buildSources(records: ActivityRecord[]): SourceRow[] {
  const groups = new Map<string, ActivityRecord[]>()
  for (const record of records) {
    const label = platformLabel(record)
    const list = groups.get(label) ?? []
    list.push(record)
    groups.set(label, list)
  }
  return Array.from(groups.entries()).map(([source, items]) => {
    const sentimentCounts: Record<SentimentLabel, number> = { positive: 0, negative: 0, neutral: 0, mixed: 0 }
    for (const item of items) sentimentCounts[classifySentiment(item).label] += 1
    const categories = Array.from(new Set(items.map((item) => item.issue_category)))
    return {
      source,
      records: items.length,
      clusters: new Set(items.map((item) => item.issue_id)).size,
      sentiment: sentimentCounts,
      categories,
      reliability: source.includes('Platform') ? 'Medium' : 'High',
    }
  })
}

export function buildDuplicateCandidates(discussions: SocialDiscussion[]): DuplicateCandidate[] {
  const candidates: DuplicateCandidate[] = []
  for (let i = 0; i < discussions.length; i += 1) {
    for (let j = i + 1; j < discussions.length; j += 1) {
      const left = discussions[i]
      const right = discussions[j]
      if (left.discussion_id === right.discussion_id) continue
      const leftTokens = new Set(tokens(left.content))
      const rightTokens = new Set(tokens(right.content))
      const intersection = Array.from(leftTokens).filter((token) => rightTokens.has(token)).length
      const union = new Set([...leftTokens, ...rightTokens]).size
      const score = union === 0 ? 0 : intersection / union
      const sameCategory = left.issue_category === right.issue_category
      const finalScore = sameCategory ? Math.min(1, score + 0.2) : score
      if (finalScore >= 0.35) {
        candidates.push({
          primary_id: left.discussion_id,
          candidate_id: right.discussion_id,
          similarity_score: finalScore,
          detection_reason: sameCategory
            ? 'Similar issue category and overlapping discussion text.'
            : 'Overlapping discussion text across categories.',
          primary_text: left.content,
          candidate_text: right.content,
          location_comparison: `${left.referenced_location} vs ${right.referenced_location}`,
        })
      }
    }
  }
  return candidates
    .sort((a, b) => b.similarity_score - a.similarity_score)
    .slice(0, 20)
}

export function buildMapPoints(records: ActivityRecord[]) {
  const issueCounts = new Map<string, number>()
  for (const record of records) issueCounts.set(record.issue_id, (issueCounts.get(record.issue_id) ?? 0) + 1)
  return Array.from(issueCounts.entries())
    .map(([issueId, count]) => {
      const issue = issues.find((item) => item.issue_id === issueId)
      if (!issue) return null
      return {
        issueId,
        title: issue.issue_title,
        category: issue.issue_category,
        severity: issue.severity,
        ward: issue.ward,
        constituencyName: constituencies.find((item) => item.constituency_id === issue.constituency_id)?.constituency_name ?? 'Unknown',
        latitude: issue.latitude,
        longitude: issue.longitude,
        count,
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
}