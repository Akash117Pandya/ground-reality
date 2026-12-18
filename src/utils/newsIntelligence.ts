import { issues, constituencies } from '@/data'
import { newsRecords } from '@/data/news'
import type { NewsRecord } from '@/types'
import type { ActivityRecord, IssueCategory } from '@/types'

export type NewsSentiment = 'positive' | 'negative' | 'neutral' | 'mixed'

export interface NewsArticle {
  article_id: string
  headline: string
  summary: string
  article_content: string
  source_id: string
  publication_date: string
  issue_category: IssueCategory
  sentiment: NewsSentiment
  relevance_score: number
  mentioned_locations: string[]
  geographic_id: string
  event_id: string
  related_issue_ids: string[]
  entities: NewsEntity[]
}

export interface NewsSource {
  source_id: string
  source_name: string
  source_type: string
  status: string
  reliability_metadata: string
  last_collection: string
  articles: number
  relevant_articles: number
}

export interface NewsEntity {
  entity_id: string
  article_id: string
  entity_name: string
  entity_type: string
  confidence_score: number
}

export interface NewsEvent {
  event_id: string
  event_title: string
  issue_category: IssueCategory
  geographic_id: string
  article_ids: string[]
  first_reported: string
  last_reported: string
  publishers: string[]
}

export interface NewsCluster {
  cluster_id: string
  article_ids: string[]
  similarity_score: number
  shared_entities: string[]
  issue_category: IssueCategory
}

export interface EmergingNewsTopic {
  topic: string
  current_volume: number
  baseline_volume: number
  percentage_change: number
  leading_constituency: string
  supporting_ids: string[]
}

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'about', 'after', 'before'])

function tokens(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((token) => token.length > 2 && !STOP_WORDS.has(token))
}

function jaccard(a: string[], b: string[]): number {
  const left = new Set(a)
  const right = new Set(b)
  const intersection = Array.from(left).filter((token) => right.has(token)).length
  const union = new Set([...left, ...right]).size
  return union === 0 ? 0 : intersection / union
}

function sourceType(source: string): string {
  if (source.includes('Chronicle')) return 'Regional news portal'
  if (source.includes('Times')) return 'Digital news platform'
  if (source.includes('Post')) return 'Local newspaper'
  if (source.includes('Herald')) return 'Community news publication'
  return 'Public RSS feed'
}

function reliability(source: string): string {
  if (source.includes('Chronicle') || source.includes('Times')) return 'High'
  if (source.includes('Post')) return 'Medium'
  return 'Medium'
}

function relatedIssue(article: NewsRecord): string[] {
  const matches = issues.filter((issue) => issue.constituency_id === article.constituency_id && issue.issue_category === article.issue_category)
  return matches.slice(0, 2).map((issue) => issue.issue_id)
}

function mentionedLocations(article: NewsRecord): string[] {
  return article.location.split(',').map((part: string) => part.trim()).filter(Boolean)
}

function extractEntities(article: NewsRecord): NewsEntity[] {
  const entities: NewsEntity[] = []
  let sequence = 1
  const add = (name: string, type: string, confidence: number) => {
    entities.push({
      entity_id: `${article.news_id}-ENT-${sequence++}`,
      article_id: article.news_id,
      entity_name: name,
      entity_type: type,
      confidence_score: confidence,
    })
  }
  const constituency = constituencies.find((item) => item.constituency_id === article.constituency_id)
  add(article.location, 'location', 0.9)
  if (constituency) {
    add(constituency.constituency_name, 'constituency', 0.95)
    add(constituency.district, 'district', 0.9)
  }
  for (const location of mentionedLocations(article)) {
    if (/Ward/i.test(location)) add(location, 'ward', 0.88)
  }
  add(article.issue_category, 'issue_category', 0.92)
  const departmentMap: Record<IssueCategory, string> = {
    'Water Supply': 'Water Board',
    'Road Infrastructure': 'Public Works Department',
    'Traffic Congestion': 'Traffic Police',
    Electricity: 'Power Distribution Company',
    'Waste Management': 'Municipal Sanitation Department',
    Healthcare: 'Health Department',
    Education: 'Education Department',
    Employment: 'Skill Development Office',
    'Public Transport': 'Transport Department',
    Sanitation: 'Municipal Sanitation Department',
  }
  add(departmentMap[article.issue_category as IssueCategory], 'department', 0.82)
  const institutionMap: Record<IssueCategory, string> = {
    'Water Supply': 'Water supply network',
    'Road Infrastructure': 'Road network',
    'Traffic Congestion': 'Road junction',
    Electricity: 'Power feeder',
    'Waste Management': 'Collection route',
    Healthcare: 'Primary health centre',
    Education: 'Government school',
    Employment: 'Skill centre',
    'Public Transport': 'Bus route',
    Sanitation: 'Drainage network',
  }
  add(institutionMap[article.issue_category as IssueCategory], 'infrastructure', 0.8)
  return entities
}

function sentimentLabel(article: NewsRecord): NewsSentiment {
  if (article.sentiment === 'negative' && /but|mixed|review|survey/i.test(article.summary)) return 'mixed'
  return article.sentiment
}

function relevanceScore(article: NewsRecord, selectedConstituencyId: string, endKey: string): number {
  const geographic = selectedConstituencyId
    ? article.constituency_id === selectedConstituencyId ? 100 : 30
    : 70
  const issue = 75
  const source = reliability(article.source) === 'High' ? 90 : 70
  const days = Math.max(0, Math.round((new Date(endKey).getTime() - new Date(article.publication_date).getTime()) / 86400000))
  const recency = Math.max(35, 100 - days * 2)
  const content = relatedIssue(article).length > 0 ? 85 : 55
  const score = geographic * 0.25 + issue * 0.2 + source * 0.15 + recency * 0.2 + content * 0.2
  return Math.round(score)
}

export function newsArticles(
  records: NewsRecord[],
  selectedConstituencyId: string,
  range: { startKey: string; endKey: string },
): NewsArticle[] {
  const scopedIds = new Set(
    records
      .filter((record) => {
        const key = record.publication_date.slice(0, 10)
        const inConstituency = selectedConstituencyId ? record.constituency_id === selectedConstituencyId : true
        return inConstituency && key >= range.startKey && key <= range.endKey
      })
      .map((record) => record.news_id),
  )
  return records
    .filter((record) => scopedIds.has(record.news_id))
    .map((record) => {
      const articleIssues = relatedIssue(record)
      const eventId = `${record.constituency_id}-${record.issue_category}-${record.publication_date.slice(0, 10)}`
      return {
        article_id: record.news_id,
        headline: record.headline,
        summary: record.summary,
        article_content: `${record.summary} This synthetic article is part of the demonstration dataset and does not describe a real event.`,
        source_id: record.source,
        publication_date: record.publication_date,
        issue_category: record.issue_category,
        sentiment: sentimentLabel(record),
        relevance_score: relevanceScore(record, selectedConstituencyId, range.endKey),
        mentioned_locations: mentionedLocations(record),
        geographic_id: record.constituency_id,
        event_id: eventId,
        related_issue_ids: articleIssues,
        entities: extractEntities(record),
      }
    })
}

export function newsSources(articles: NewsArticle[]): NewsSource[] {
  const groups = new Map<string, NewsArticle[]>()
  for (const article of articles) {
    const list = groups.get(article.source_id) ?? []
    list.push(article)
    groups.set(article.source_id, list)
  }
  return Array.from(groups.entries()).map(([source, items]) => ({
    source_id: source,
    source_name: source,
    source_type: sourceType(source),
    status: 'Active',
    reliability_metadata: reliability(source),
    last_collection: items.reduce((max, item) => (item.publication_date > max ? item.publication_date : max), items[0].publication_date),
    articles: items.length,
    relevant_articles: items.filter((item) => item.relevance_score >= 50).length,
  }))
}

export function newsEvents(articles: NewsArticle[]): NewsEvent[] {
  const groups = new Map<string, NewsArticle[]>()
  for (const article of articles) {
    const list = groups.get(article.event_id) ?? []
    list.push(article)
    groups.set(article.event_id, list)
  }
  return Array.from(groups.entries()).map(([eventId, items]) => ({
    event_id: eventId,
    event_title: items[0].headline,
    issue_category: items[0].issue_category,
    geographic_id: items[0].geographic_id,
    article_ids: items.map((item) => item.article_id),
    first_reported: items.reduce((min, item) => (item.publication_date < min ? item.publication_date : min), items[0].publication_date),
    last_reported: items.reduce((max, item) => (item.publication_date > max ? item.publication_date : max), items[0].publication_date),
    publishers: Array.from(new Set(items.map((item) => item.source_id))),
  }))
}

export function newsClusters(articles: NewsArticle[]): NewsCluster[] {
  const clusters: NewsCluster[] = []
  for (let i = 0; i < articles.length; i += 1) {
    for (let j = i + 1; j < articles.length; j += 1) {
      const left = articles[i]
      const right = articles[j]
      const score = jaccard(tokens(left.headline + ' ' + left.summary), tokens(right.headline + ' ' + right.summary))
      const sameCategory = left.issue_category === right.issue_category
      const finalScore = sameCategory ? Math.min(1, score + 0.25) : score
      if (finalScore >= 0.3) {
        clusters.push({
          cluster_id: `${left.article_id}-${right.article_id}`,
          article_ids: [left.article_id, right.article_id],
          similarity_score: finalScore,
          shared_entities: Array.from(new Set([...left.entities.map((entity) => entity.entity_name), ...right.entities.map((entity) => entity.entity_name)])).slice(0, 4),
          issue_category: left.issue_category,
        })
      }
    }
  }
  return clusters.sort((a, b) => b.similarity_score - a.similarity_score).slice(0, 15)
}

export function emergingNewsTopics(articles: NewsArticle[]): EmergingNewsTopic[] {
  const groups = new Map<string, NewsArticle[]>()
  for (const article of articles) {
    const list = groups.get(article.issue_category) ?? []
    list.push(article)
    groups.set(article.issue_category, list)
  }
  const recentStart = '2026-12-06'
  return Array.from(groups.entries())
    .map(([category, items]) => {
      const recent = items.filter((item) => item.publication_date.slice(0, 10) >= recentStart).length
      const baseline = items.length - recent
      const change = baseline === 0 ? (recent >= 2 ? 100 : 0) : Math.round(((recent - baseline / 2) / Math.max(1, baseline / 2)) * 100)
      const constituencyCounts = new Map<string, number>()
      for (const item of items) constituencyCounts.set(item.geographic_id, (constituencyCounts.get(item.geographic_id) ?? 0) + 1)
      const leading = Array.from(constituencyCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
      const constituencyName = constituencies.find((item) => item.constituency_id === leading)?.constituency_name ?? leading
      return {
        topic: category,
        current_volume: recent,
        baseline_volume: baseline,
        percentage_change: change,
        leading_constituency: constituencyName,
        supporting_ids: items.slice(0, 4).map((item) => item.article_id),
      }
    })
    .filter((item) => item.current_volume >= 2)
    .sort((a, b) => b.percentage_change - a.percentage_change)
}

export function newsMapPoints(articles: NewsArticle[]) {
  const counts = new Map<string, number>()
  for (const article of articles) {
    const key = article.related_issue_ids[0] ?? article.geographic_id
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([key, count]) => {
      const issue = issues.find((item) => item.issue_id === key)
      const constituency = constituencies.find((item) => item.constituency_id === key)
      if (!issue && !constituency) return null
      return {
        issueId: key,
        title: issue?.issue_title ?? `${constituency?.constituency_name ?? key} news coverage`,
        category: issue?.issue_category ?? articles.find((item) => item.geographic_id === key)?.issue_category ?? 'Road Infrastructure',
        severity: issue?.severity ?? 'medium',
        ward: issue?.ward ?? 'Multiple wards',
        constituencyName: constituency?.constituency_name ?? issues.find((item) => item.issue_id === key)?.constituency_id ?? key,
        latitude: issue?.latitude ?? constituency?.centroid.latitude ?? 0,
        longitude: issue?.longitude ?? constituency?.centroid.longitude ?? 0,
        count,
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
}

export function newsToActivityRecords(articles: NewsArticle[]): ActivityRecord[] {
  return articles.map((article) => ({
    record_id: article.article_id,
    issue_id: article.related_issue_ids[0] ?? article.article_id,
    constituency_id: article.geographic_id,
    issue_category: article.issue_category,
    ward: article.mentioned_locations[0] ?? 'Unknown',
    source_type: 'news',
    title: article.headline,
    description: article.summary,
    timestamp: article.publication_date,
    verification_status: 'verified',
    resolution_status: 'open',
    data_provenance: 'simulated',
  }))
}

export { newsRecords }