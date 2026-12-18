import {
  activityRecords,
  aiInsights,
  citizenReports,
  constituencies,
  issues,
  newsRecords,
} from '@/data'
import type {
  ActivityRecord,
  AIInsight,
  CitizenReport,
  Constituency,
  Issue,
  NewsRecord,
} from '@/types'
import { request } from './client'

/**
 * Read APIs for the intelligence modules.
 *
 * These functions mirror the shape of future REST endpoints, for example
 * `GET /api/v1/constituencies` or `GET /api/v1/issues?constituency_id=CP-001`.
 */

export function fetchConstituencies(): Promise<{ data: Constituency[] }> {
  return request<Constituency[]>(constituencies)
}

export function fetchIssues(constituencyId?: string): Promise<{ data: Issue[] }> {
  const data = constituencyId
    ? issues.filter((issue) => issue.constituency_id === constituencyId)
    : issues
  return request<Issue[]>(data)
}

export function fetchCitizenReports(constituencyId?: string): Promise<{ data: CitizenReport[] }> {
  const data = constituencyId
    ? citizenReports.filter((report) => report.constituency_id === constituencyId)
    : citizenReports
  return request<CitizenReport[]>(data)
}

export function fetchNewsRecords(constituencyId?: string): Promise<{ data: NewsRecord[] }> {
  const data = constituencyId
    ? newsRecords.filter((record) => record.constituency_id === constituencyId)
    : newsRecords
  return request<NewsRecord[]>(data)
}

export function fetchInsights(constituencyId?: string): Promise<{ data: AIInsight[] }> {
  const data = constituencyId
    ? aiInsights.filter((insight) => insight.constituency_id === constituencyId)
    : aiInsights
  return request<AIInsight[]>(data)
}

export function fetchActivityRecords(): Promise<{ data: ActivityRecord[] }> {
  return request<ActivityRecord[]>(activityRecords)
}

/** Dataset readiness counters shown on the module placeholder pages. */
export function fetchDatasetSummary(): Promise<{
  data: {
    constituencies: number
    issues: number
    reports: number
    news: number
    insights: number
    categories: number
  }
}> {
  return request({
    constituencies: constituencies.length,
    issues: issues.length,
    reports: citizenReports.length,
    news: newsRecords.length,
    insights: aiInsights.length,
    categories: new Set(issues.map((issue) => issue.issue_category)).size,
  })
}
