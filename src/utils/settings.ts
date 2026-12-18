export type ThemePreference = 'light' | 'dark' | 'system'
export type LayoutDensity = 'compact' | 'comfortable'
export type ChartPreference = 'bar' | 'line' | 'area'

export interface GeneralSettings {
  applicationName: string
  workspaceName: string
  workspaceDescription: string
  defaultLandingPage: string
  defaultReportingPeriod: string
  defaultConstituencyId: string
  defaultDashboardView: string
}

export interface WorkspaceSettings {
  defaultDateRange: string
  preferredChartType: ChartPreference
  defaultDataSource: string
  tablePageSize: number
  defaultSorting: string
  dashboardRefresh: string
  numberFormatting: string
  displayDensity: LayoutDensity
}

export interface RegionalSettings {
  country: string
  state: string
  district: string
  defaultConstituencyId: string
  geographicHierarchy: string
  timeZone: string
  dateFormat: string
  numberFormat: string
  mapDefaultZoom: number
  mapDefaultCenter: string
}

export interface AnalyticsSettings {
  defaultReportingPeriod: string
  lowSeverityThreshold: number
  mediumSeverityThreshold: number
  highSeverityThreshold: number
  emergingIssueThreshold: number
  stableTrendThreshold: number
  duplicateSimilarityThreshold: number
  anomalySensitivity: number
  minimumRecordsForInsights: number
  aggregationGranularity: string
}

export interface NotificationSettings {
  criticalIssue: boolean
  emergingIssue: boolean
  pipelineFailure: boolean
  dataSourceFailure: boolean
  reportCompleted: boolean
  dataQualityWarning: boolean
  scheduledReport: boolean
}

export interface ProfileSettings {
  displayName: string
  email: string
  jobTitle: string
  preferredLanguage: string
  timeZone: string
}

export interface AccessSettings {
  currentRole: string
}

export interface AppearanceSettings {
  theme: ThemePreference
  layoutDensity: LayoutDensity
  sidebarDefaultCollapsed: boolean
  reducedMotion: boolean
}

export interface IntegrationStatus {
  name: string
  description: string
  category: string
  status: 'Not Configured' | 'Configuration Required' | 'Connected (Simulated)' | 'Connection Failed (Simulated)'
  lastConnection: string
}

export interface ApplicationSettings {
  general: GeneralSettings
  workspace: WorkspaceSettings
  regional: RegionalSettings
  analytics: AnalyticsSettings
  notifications: NotificationSettings
  profile: ProfileSettings
  access: AccessSettings
  appearance: AppearanceSettings
  integrations: IntegrationStatus[]
  updatedAt: string
}

export const defaultSettings: ApplicationSettings = {
  general: {
    applicationName: 'Ground Reality',
    workspaceName: 'Ground Reality Workspace',
    workspaceDescription: 'Synthetic constituency intelligence prototype.',
    defaultLandingPage: '/command-center',
    defaultReportingPeriod: '30 days',
    defaultConstituencyId: '',
    defaultDashboardView: 'Command Center',
  },
  workspace: {
    defaultDateRange: '30d',
    preferredChartType: 'bar',
    defaultDataSource: 'All sources',
    tablePageSize: 10,
    defaultSorting: 'Newest first',
    dashboardRefresh: 'Manual',
    numberFormatting: 'Standard',
    displayDensity: 'comfortable',
  },
  regional: {
    country: 'India',
    state: 'Madhya Pradesh',
    district: 'Nandipur',
    defaultConstituencyId: '',
    geographicHierarchy: 'State > District > Constituency > Ward',
    timeZone: 'Asia/Kolkata',
    dateFormat: 'DD MMM YYYY',
    numberFormat: 'Indian grouping',
    mapDefaultZoom: 7,
    mapDefaultCenter: '22.9, 79.15',
  },
  analytics: {
    defaultReportingPeriod: '30 days',
    lowSeverityThreshold: 20,
    mediumSeverityThreshold: 45,
    highSeverityThreshold: 70,
    emergingIssueThreshold: 25,
    stableTrendThreshold: 5,
    duplicateSimilarityThreshold: 80,
    anomalySensitivity: 3,
    minimumRecordsForInsights: 5,
    aggregationGranularity: 'Daily',
  },
  notifications: {
    criticalIssue: true,
    emergingIssue: true,
    pipelineFailure: true,
    dataSourceFailure: true,
    reportCompleted: true,
    dataQualityWarning: true,
    scheduledReport: false,
  },
  profile: {
    displayName: 'Demo Analyst',
    email: 'analyst@example.com',
    jobTitle: 'Intelligence Analyst',
    preferredLanguage: 'English',
    timeZone: 'Asia/Kolkata',
  },
  access: {
    currentRole: 'Intelligence Analyst',
  },
  appearance: {
    theme: 'light',
    layoutDensity: 'comfortable',
    sidebarDefaultCollapsed: false,
    reducedMotion: false,
  },
  integrations: [
    { name: 'Government Open Data', description: 'Future government open data integration.', category: 'Government Open Data', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'Public Complaint Portals', description: 'Future complaint portal integration.', category: 'Public Complaint Portals', status: 'Configuration Required', lastConnection: 'Never' },
    { name: 'News Data Providers', description: 'Future news provider integration.', category: 'News Data Providers', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'Public Social Data', description: 'Future social data integration.', category: 'Public Social Data', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'Geographic Data Providers', description: 'Future geographic provider integration.', category: 'Geographic Data Providers', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'PostgreSQL', description: 'Future PostgreSQL integration.', category: 'Database', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'Python FastAPI', description: 'Future FastAPI integration.', category: 'Backend', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'Apache Airflow', description: 'Future Airflow integration.', category: 'Orchestration', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'Cloud Storage', description: 'Future cloud storage integration.', category: 'Storage', status: 'Not Configured', lastConnection: 'Never' },
    { name: 'LLM Services', description: 'Future LLM integration.', category: 'AI', status: 'Not Configured', lastConnection: 'Never' },
  ],
  updatedAt: new Date().toISOString(),
}

export const SETTINGS_KEY = 'cp.settings'

export function loadSettings(): ApplicationSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return defaultSettings
    const parsed = JSON.parse(raw) as ApplicationSettings
    return { ...defaultSettings, ...parsed, general: { ...defaultSettings.general, ...parsed.general }, workspace: { ...defaultSettings.workspace, ...parsed.workspace }, regional: { ...defaultSettings.regional, ...parsed.regional }, analytics: { ...defaultSettings.analytics, ...parsed.analytics }, notifications: { ...defaultSettings.notifications, ...parsed.notifications }, profile: { ...defaultSettings.profile, ...parsed.profile }, access: { ...defaultSettings.access, ...parsed.access }, appearance: { ...defaultSettings.appearance, ...parsed.appearance }, integrations: parsed.integrations ?? defaultSettings.integrations }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: ApplicationSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, updatedAt: new Date().toISOString() }))
}

export function resetSettingsSection<K extends keyof ApplicationSettings>(section: K): ApplicationSettings {
  const current = loadSettings()
  const next = { ...current, [section]: defaultSettings[section], updatedAt: new Date().toISOString() }
  saveSettings(next)
  return next
}

export function resetAllSettings(): ApplicationSettings {
  saveSettings(defaultSettings)
  return defaultSettings
}

export function validateAnalytics(settings: AnalyticsSettings): string[] {
  const errors: string[] = []
  if (settings.lowSeverityThreshold < 0 || settings.lowSeverityThreshold > 100) errors.push('Low severity threshold must be between 0 and 100.')
  if (settings.mediumSeverityThreshold < 0 || settings.mediumSeverityThreshold > 100) errors.push('Medium severity threshold must be between 0 and 100.')
  if (settings.highSeverityThreshold < 0 || settings.highSeverityThreshold > 100) errors.push('High severity threshold must be between 0 and 100.')
  if (settings.emergingIssueThreshold < 0 || settings.emergingIssueThreshold > 100) errors.push('Emerging issue threshold must be between 0 and 100.')
  if (settings.stableTrendThreshold < 0 || settings.stableTrendThreshold > 100) errors.push('Stable trend threshold must be between 0 and 100.')
  if (settings.duplicateSimilarityThreshold < 0 || settings.duplicateSimilarityThreshold > 100) errors.push('Duplicate similarity threshold must be between 0 and 100.')
  if (settings.anomalySensitivity < 1 || settings.anomalySensitivity > 5) errors.push('Anomaly sensitivity must be between 1 and 5.')
  if (settings.minimumRecordsForInsights < 1) errors.push('Minimum records for insights must be at least 1.')
  return errors
}

export const ROLES = ['Platform Administrator', 'Intelligence Analyst', 'Data Analyst', 'Read-Only Viewer']

export const PERMISSIONS = [
  { key: 'view_dashboards', label: 'View dashboards' },
  { key: 'view_sensitive_records', label: 'View sensitive record details' },
  { key: 'manage_sources', label: 'Manage data sources' },
  { key: 'manage_pipelines', label: 'Manage pipelines' },
  { key: 'generate_reports', label: 'Generate reports' },
  { key: 'export_data', label: 'Export data' },
  { key: 'change_settings', label: 'Change system settings' },
]

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  'Platform Administrator': PERMISSIONS.map((permission) => permission.key),
  'Intelligence Analyst': ['view_dashboards', 'view_sensitive_records', 'generate_reports', 'export_data'],
  'Data Analyst': ['view_dashboards', 'manage_sources', 'manage_pipelines', 'export_data'],
  'Read-Only Viewer': ['view_dashboards'],
}