import type { IssueCategory, NavGroupKey, NavItem, Severity, Sentiment } from '@/types'

export const APP_NAME = 'Ground Reality'
export const APP_SUBTITLE = 'See what\'s happening in your neighbourhood.'
export const APP_TAGLINE = 'See what\'s happening in your neighbourhood.'
export const SIMULATED_DATA_LABEL = 'Simulated data'

export const NAV_GROUPS: { key: NavGroupKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'geographic', label: 'Geographic Intelligence' },
  { key: 'issue', label: 'Issue Intelligence' },
  { key: 'ai', label: 'AI & External Intelligence' },
  { key: 'dataops', label: 'Data Operations' },
  { key: 'reporting', label: 'Reporting & Administration' },
]

const BASE_NAV_ITEMS: NavItem[] = [
  {
    key: 'command-center',
    label: 'Command Center',
    path: '/command-center',
    icon: 'LayoutDashboard',
    description:
      'Overall constituency intelligence: KPI cards, issue summaries, recent activity and generated insights.',
    group: 'overview',
    inScope: true,
  },
  {
    key: 'constituency-explorer',
    label: 'Constituency Explorer',
    path: '/constituency-explorer',
    icon: 'MapPin',
    description:
      'Search and explore constituencies, districts, wards, geographic boundaries and issue locations.',
    group: 'geographic',
    inScope: true,
  },
  {
    key: 'state-research-coverage',
    label: 'State Research Coverage',
    path: '/state-coverage',
    icon: 'Database',
    description:
      'Pan-India research coverage, verification status, source traceability and data quality findings for all 28 states.',
    group: 'geographic',
    inScope: true,
  },
  {
    key: 'issue-intelligence',
    label: 'Issue Intelligence',
    path: '/issue-intelligence',
    icon: 'AlertTriangle',
    description:
      'Ranked issues, severity levels, reporting frequency, emerging concerns and trend detail.',
    group: 'issue',
    inScope: true,
  },
  {
    key: 'report-problem',
    label: 'Report Problem',
    path: '/report-problem',
    icon: 'Megaphone',
    description:
      'Public citizen reporting portal with location, evidence and intelligent duplicate detection.',
    group: 'reporting',
    inScope: true,
  },
  {
    key: 'ai-agent-center',
    label: 'AI Agent Center',
    path: '/ai-agent-center',
    icon: 'Bot',
    description:
      'Simulated monitoring agents, execution status, task history and generated findings.',
    group: 'ai',
    inScope: true,
  },
  {
    key: 'social-listening',
    label: 'Social Listening',
    path: '/social-listening',
    icon: 'MessagesSquare',
    description:
      'Public social discussions, topic detection, sentiment, issue classification and location extraction.',
    group: 'ai',
    inScope: true,
  },
  {
    key: 'news-intelligence',
    label: 'News Intelligence',
    path: '/news-intelligence',
    icon: 'Newspaper',
    description:
      'Local news monitoring, article classification, entity extraction and news-based issue detection.',
    group: 'ai',
    inScope: true,
  },
  {
    key: 'complaint-analysis',
    label: 'Complaint Analysis',
    path: '/complaint-analysis',
    icon: 'ClipboardList',
    description:
      'Complaint categorisation, status tracking, duplicate identification and resolution analysis.',
    group: 'issue',
    inScope: true,
  },
  {
    key: 'semantic-data-explorer',
    label: 'Semantic Data Explorer',
    path: '/semantic-data-explorer',
    icon: 'Search',
    description:
      'Natural language queries across the unified data model, semantic search and structured analytics.',
    group: 'ai',
    inScope: true,
  },
  {
    key: 'geospatial-intelligence',
    label: 'Geospatial Intelligence',
    path: '/geospatial-intelligence',
    icon: 'Map',
    description:
      'Interactive maps, issue heatmaps, location clusters and geographic hotspot detection.',
    group: 'geographic',
    inScope: true,
  },
  {
    key: 'trend-analysis',
    label: 'Trend Analysis',
    path: '/trend-analysis',
    icon: 'TrendingUp',
    description:
      'Historical patterns, monthly comparisons, forecasting and anomaly detection.',
    group: 'issue',
    inScope: true,
  },
  {
    key: 'comparative-analytics',
    label: 'Comparative Analytics',
    path: '/comparative-analytics',
    icon: 'GitCompare',
    description:
      'Compare constituencies, districts, issue categories and reporting periods side by side.',
    group: 'issue',
    inScope: false,
  },
  {
    key: 'reports-insights',
    label: 'Reports & Insights',
    path: '/reports-insights',
    icon: 'FileText',
    description:
      'Generated summaries, downloadable reports and executive intelligence briefings.',
    group: 'reporting',
    inScope: false,
  },
  {
    key: 'data-sources',
    label: 'Data Sources',
    path: '/data-sources',
    icon: 'Database',
    description:
      'Manage available data sources, their connection status and collection metadata.',
    group: 'dataops',
    inScope: false,
  },
  {
    key: 'data-pipelines',
    label: 'Data Pipelines',
    path: '/data-pipelines',
    icon: 'Workflow',
    description:
      'View processing stages, execution logs, validation status and pipeline health.',
    group: 'dataops',
    inScope: false,
  },
  {
    key: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: 'Settings',
    description:
      'Manage user preferences, interface settings and application configuration.',
    group: 'reporting',
    inScope: false,
  },
]

/**
 * Administrative routes live under /admin. The public citizen portal uses its
 * own small navigation set, so internal modules are never linked publicly.
 */
export const NAV_ITEMS: NavItem[] = BASE_NAV_ITEMS.map((item) => ({
  ...item,
  path: `/admin${item.path}`,
}))

export const ISSUE_CATEGORIES: IssueCategory[] = [
  'Water Supply',
  'Road Infrastructure',
  'Traffic Congestion',
  'Electricity',
  'Waste Management',
  'Healthcare',
  'Education',
  'Employment',
  'Public Transport',
  'Sanitation',
]

export const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'medium', 'low']

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const SENTIMENT_LABEL: Record<Sentiment, string> = {
  positive: 'Positive',
  neutral: 'Neutral',
  negative: 'Negative',
}

export const DATE_RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'custom', label: 'Custom range' },
] as const

export type DateRangeValue = (typeof DATE_RANGE_OPTIONS)[number]['value']
