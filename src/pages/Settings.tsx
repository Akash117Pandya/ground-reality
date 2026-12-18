import { useEffect, useState } from 'react'
import { Save, RotateCcw } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import {
  loadSettings,
  saveSettings,
  resetSettingsSection,
  validateAnalytics,
  ROLES,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  type ApplicationSettings,
} from '@/utils/settings'
import { constituencies } from '@/data/constituencies'
import { activityRecords } from '@/data/activity'
import { formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { Badge } from '@/components/common/Badge'

const TABS = ['general', 'workspace', 'regional', 'analytics', 'notifications', 'profile', 'access', 'appearance', 'integrations', 'data', 'about'] as const
type Tab = typeof TABS[number]

export default function Settings() {
  const { setSelectedConstituencyId, toggleSidebar, sidebarCollapsed, setSelectedDateRange } = useApp()
  const [, setStoredSidebarCollapsed] = useLocalStorage<boolean>('cp.sidebarCollapsed', false)
  const [settings, setSettings] = useState<ApplicationSettings>(loadSettings())
  const [tab, setTab] = useState<Tab>('general')
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [resetConfirm, setResetConfirm] = useState(false)

  const update = (updater: (previous: ApplicationSettings) => ApplicationSettings) => {
    setSettings((previous) => {
      const next = updater(previous)
      saveSettings(next)
      return next
    })
  }

  const applyGlobal = (next: ApplicationSettings) => {
    if (next.general.defaultConstituencyId) setSelectedConstituencyId(next.general.defaultConstituencyId)
    if (next.regional.defaultConstituencyId) setSelectedConstituencyId(next.regional.defaultConstituencyId)
    setSelectedDateRange(next.workspace.defaultDateRange as any)
    setStoredSidebarCollapsed(next.appearance.sidebarDefaultCollapsed)
    if (sidebarCollapsed !== next.appearance.sidebarDefaultCollapsed) toggleSidebar()
    document.documentElement.dataset.theme = next.appearance.theme
    document.documentElement.dataset.density = next.appearance.layoutDensity
    document.documentElement.style.setProperty('--table-density', next.appearance.layoutDensity === 'compact' ? '6px' : '10px')
  }

  useEffect(() => {
    applyGlobal(settings)
  }, [])

  const saveSection = () => {
    const errors = validateAnalytics(settings.analytics)
    setValidationErrors(errors)
    if (errors.length > 0) return
    saveSettings(settings)
    applyGlobal(settings)
  }

  const resetSection = (section: keyof ApplicationSettings) => {
    const next = resetSettingsSection(section)
    setSettings(next)
    applyGlobal(next)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Configure your Ground Reality workspace, preferences, data management and application behaviour."
        eyebrow={<><Badge tone="outline">Settings</Badge><Badge tone="accent">Configuration</Badge><SimulatedBadge /></>}
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item)}>
            {item}
          </Button>
        ))}
      </div>

      {tab === 'general' && (
        <Card>
          <CardHeader title="General settings" subtitle="Workspace identity and defaults." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-3">
            <input value={settings.general.applicationName} onChange={(event) => update((previous) => ({ ...previous, general: { ...previous.general, applicationName: event.target.value } }))} placeholder="Application name" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.general.workspaceName} onChange={(event) => update((previous) => ({ ...previous, general: { ...previous.general, workspaceName: event.target.value } }))} placeholder="Workspace name" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <textarea value={settings.general.workspaceDescription} onChange={(event) => update((previous) => ({ ...previous, general: { ...previous.general, workspaceDescription: event.target.value } }))} placeholder="Workspace description" className="min-h-[70px] w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
            <Select value={settings.general.defaultLandingPage} onChange={(value) => update((previous) => ({ ...previous, general: { ...previous.general, defaultLandingPage: value } }))} options={[{ value: '/command-center', label: 'Command Center' }, { value: '/constituency-explorer', label: 'Constituency Explorer' }, { value: '/issue-intelligence', label: 'Issue Intelligence' }]} size="sm" />
            <Select value={settings.general.defaultReportingPeriod} onChange={(value) => update((previous) => ({ ...previous, general: { ...previous.general, defaultReportingPeriod: value } }))} options={[{ value: '7 days', label: '7 days' }, { value: '30 days', label: '30 days' }, { value: '90 days', label: '90 days' }]} size="sm" />
            <Select value={settings.general.defaultConstituencyId} onChange={(value) => update((previous) => ({ ...previous, general: { ...previous.general, defaultConstituencyId: value } }))} options={[{ value: '', label: 'All constituencies' }, ...constituencies.map((item) => ({ value: item.constituency_id, label: item.constituency_name }))]} size="sm" />
            <Select value={settings.general.defaultDashboardView} onChange={(value) => update((previous) => ({ ...previous, general: { ...previous.general, defaultDashboardView: value } }))} options={[{ value: 'Command Center', label: 'Command Center' }, { value: 'Constituency Explorer', label: 'Constituency Explorer' }]} size="sm" />
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('general')}>Reset defaults</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'workspace' && (
        <Card>
          <CardHeader title="Workspace preferences" subtitle="Display and interaction defaults." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-3">
            <Select value={settings.workspace.defaultDateRange} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, defaultDateRange: value } }))} options={[{ value: '7d', label: '7 days' }, { value: '30d', label: '30 days' }, { value: '90d', label: '90 days' }]} size="sm" />
            <Select value={settings.workspace.preferredChartType} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, preferredChartType: value as 'bar' | 'line' | 'area' } }))} options={[{ value: 'bar', label: 'Bar' }, { value: 'line', label: 'Line' }, { value: 'area', label: 'Area' }]} size="sm" />
            <Select value={settings.workspace.defaultDataSource} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, defaultDataSource: value } }))} options={[{ value: 'All sources', label: 'All sources' }, { value: 'Complaints', label: 'Complaints' }, { value: 'News', label: 'News' }, { value: 'Social', label: 'Social' }]} size="sm" />
            <Select value={String(settings.workspace.tablePageSize)} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, tablePageSize: Number(value) } }))} options={[{ value: '10', label: '10' }, { value: '25', label: '25' }, { value: '50', label: '50' }]} size="sm" />
            <Select value={settings.workspace.defaultSorting} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, defaultSorting: value } }))} options={[{ value: 'Newest first', label: 'Newest first' }, { value: 'Oldest first', label: 'Oldest first' }, { value: 'Title', label: 'Title' }]} size="sm" />
            <Select value={settings.workspace.dashboardRefresh} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, dashboardRefresh: value } }))} options={[{ value: 'Manual', label: 'Manual' }, { value: 'On navigation', label: 'On navigation' }]} size="sm" />
            <Select value={settings.workspace.numberFormatting} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, numberFormatting: value } }))} options={[{ value: 'Standard', label: 'Standard' }, { value: 'Compact', label: 'Compact' }]} size="sm" />
            <Select value={settings.workspace.displayDensity} onChange={(value) => update((previous) => ({ ...previous, workspace: { ...previous.workspace, displayDensity: value as 'compact' | 'comfortable' } }))} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }]} size="sm" />
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('workspace')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'regional' && (
        <Card>
          <CardHeader title="Regional and geographic settings" subtitle="Location and formatting defaults." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-3">
            <input value={settings.regional.country} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, country: event.target.value } }))} placeholder="Country" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.regional.state} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, state: event.target.value } }))} placeholder="State" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.regional.district} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, district: event.target.value } }))} placeholder="District" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <Select value={settings.regional.defaultConstituencyId} onChange={(value) => update((previous) => ({ ...previous, regional: { ...previous.regional, defaultConstituencyId: value } }))} options={[{ value: '', label: 'All constituencies' }, ...constituencies.map((item) => ({ value: item.constituency_id, label: item.constituency_name }))]} size="sm" />
            <input value={settings.regional.geographicHierarchy} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, geographicHierarchy: event.target.value } }))} placeholder="Geographic hierarchy" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.regional.timeZone} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, timeZone: event.target.value } }))} placeholder="Time zone" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <Select value={settings.regional.dateFormat} onChange={(value) => update((previous) => ({ ...previous, regional: { ...previous.regional, dateFormat: value } }))} options={[{ value: 'DD MMM YYYY', label: 'DD MMM YYYY' }, { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' }]} size="sm" />
            <Select value={settings.regional.numberFormat} onChange={(value) => update((previous) => ({ ...previous, regional: { ...previous.regional, numberFormat: value } }))} options={[{ value: 'Indian grouping', label: 'Indian grouping' }, { value: 'International grouping', label: 'International grouping' }]} size="sm" />
            <input type="number" value={settings.regional.mapDefaultZoom} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, mapDefaultZoom: Number(event.target.value) } }))} placeholder="Map default zoom" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.regional.mapDefaultCenter} onChange={(event) => update((previous) => ({ ...previous, regional: { ...previous.regional, mapDefaultCenter: event.target.value } }))} placeholder="Map default center" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('regional')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'analytics' && (
        <Card>
          <CardHeader title="Data and analytics settings" subtitle="Thresholds and calculation parameters." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-3">
            {validationErrors.length > 0 && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">{validationErrors.join(' ')}</div>}
            <Select value={settings.analytics.defaultReportingPeriod} onChange={(value) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, defaultReportingPeriod: value } }))} options={[{ value: '7 days', label: '7 days' }, { value: '30 days', label: '30 days' }, { value: '90 days', label: '90 days' }]} size="sm" />
            <p className="text-2xs text-ink-muted">Issue severity thresholds define score boundaries for low, medium and high classifications.</p>
            <input type="number" value={settings.analytics.lowSeverityThreshold} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, lowSeverityThreshold: Number(event.target.value) } }))} placeholder="Low severity threshold" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.mediumSeverityThreshold} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, mediumSeverityThreshold: Number(event.target.value) } }))} placeholder="Medium severity threshold" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.highSeverityThreshold} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, highSeverityThreshold: Number(event.target.value) } }))} placeholder="High severity threshold" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.emergingIssueThreshold} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, emergingIssueThreshold: Number(event.target.value) } }))} placeholder="Emerging issue threshold" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.stableTrendThreshold} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, stableTrendThreshold: Number(event.target.value) } }))} placeholder="Stable trend threshold" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.duplicateSimilarityThreshold} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, duplicateSimilarityThreshold: Number(event.target.value) } }))} placeholder="Duplicate similarity threshold" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.anomalySensitivity} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, anomalySensitivity: Number(event.target.value) } }))} placeholder="Anomaly detection sensitivity" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input type="number" value={settings.analytics.minimumRecordsForInsights} onChange={(event) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, minimumRecordsForInsights: Number(event.target.value) } }))} placeholder="Minimum records for insights" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <Select value={settings.analytics.aggregationGranularity} onChange={(value) => update((previous) => ({ ...previous, analytics: { ...previous.analytics, aggregationGranularity: value } }))} options={[{ value: 'Daily', label: 'Daily' }, { value: 'Weekly', label: 'Weekly' }, { value: 'Monthly', label: 'Monthly' }]} size="sm" />
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('analytics')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'notifications' && (
        <Card>
          <CardHeader title="Notification settings" subtitle="Simulated notification preferences." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-2">
            {Object.keys(settings.notifications).map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" checked={(settings.notifications as any)[key]} onChange={(event) => update((previous) => ({ ...previous, notifications: { ...previous.notifications, [key]: event.target.checked } }))} />
                {key}
              </label>
            ))}
            <p className="text-2xs text-ink-muted">Notifications are simulated in the frontend and are not delivered externally.</p>
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('notifications')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'profile' && (
        <Card>
          <CardHeader title="User profile" subtitle="Demonstration profile." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-3">
            <input value={settings.profile.displayName} onChange={(event) => update((previous) => ({ ...previous, profile: { ...previous.profile, displayName: event.target.value } }))} placeholder="Display name" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.profile.email} onChange={(event) => update((previous) => ({ ...previous, profile: { ...previous.profile, email: event.target.value } }))} placeholder="Email" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <input value={settings.profile.jobTitle} onChange={(event) => update((previous) => ({ ...previous, profile: { ...previous.profile, jobTitle: event.target.value } }))} placeholder="Job title" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <Select value={settings.profile.preferredLanguage} onChange={(value) => update((previous) => ({ ...previous, profile: { ...previous.profile, preferredLanguage: value } }))} options={[{ value: 'English', label: 'English' }]} size="sm" />
            <input value={settings.profile.timeZone} onChange={(event) => update((previous) => ({ ...previous, profile: { ...previous.profile, timeZone: event.target.value } }))} placeholder="Time zone" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('profile')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'access' && (
        <Card>
          <CardHeader title="Access and permissions" subtitle="Simulated roles and permissions." />
          <CardBody className="space-y-3">
            <Select value={settings.access.currentRole} onChange={(value) => update((previous) => ({ ...previous, access: { ...previous.access, currentRole: value } }))} options={ROLES.map((role) => ({ value: role, label: role }))} size="sm" />
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Permission</th>
                    {ROLES.map((role) => <th key={role} className="px-3 py-2">{role}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {PERMISSIONS.map((permission) => (
                    <tr key={permission.key} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 text-ink">{permission.label}</td>
                      {ROLES.map((role) => (
                        <td key={role} className="px-3 py-2 text-ink-muted">{ROLE_PERMISSIONS[role].includes(permission.key) ? 'Yes' : 'No'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-2xs text-ink-muted">Frontend permissions are demonstrative and do not replace backend authorization.</p>
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('access')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'appearance' && (
        <Card>
          <CardHeader title="Application appearance" subtitle="Theme and layout preferences." action={<Button size="sm" variant="primary" icon={<Save size={14} />} onClick={saveSection}>Save changes</Button>} />
          <CardBody className="space-y-3">
            <Select value={settings.appearance.theme} onChange={(value) => update((previous) => ({ ...previous, appearance: { ...previous.appearance, theme: value as 'light' | 'dark' | 'system' } }))} options={[{ value: 'light', label: 'Light workspace' }, { value: 'dark', label: 'Dark workspace' }, { value: 'system', label: 'System preference' }]} size="sm" />
            <Select value={settings.appearance.layoutDensity} onChange={(value) => update((previous) => ({ ...previous, appearance: { ...previous.appearance, layoutDensity: value as 'compact' | 'comfortable' } }))} options={[{ value: 'compact', label: 'Compact layout' }, { value: 'comfortable', label: 'Comfortable layout' }]} size="sm" />
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={settings.appearance.sidebarDefaultCollapsed} onChange={(event) => update((previous) => ({ ...previous, appearance: { ...previous.appearance, sidebarDefaultCollapsed: event.target.checked } }))} />
              Sidebar collapsed by default
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={settings.appearance.reducedMotion} onChange={(event) => update((previous) => ({ ...previous, appearance: { ...previous.appearance, reducedMotion: event.target.checked } }))} />
              Reduced motion
            </label>
            <Button size="sm" variant="secondary" icon={<RotateCcw size={14} />} onClick={() => resetSection('appearance')}>Reset defaults</Button>
          </CardBody>
        </Card>
      )}

      {tab === 'integrations' && (
        <Card>
          <CardHeader title="Integration settings" subtitle="Future integration readiness." />
          <CardBody>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Integration</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Last connection</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.integrations.map((integration) => (
                    <tr key={integration.name} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 text-ink">{integration.name}</td>
                      <td className="px-3 py-2 text-ink-muted">{integration.category}</td>
                      <td className="px-3 py-2 text-ink-muted">{integration.description}</td>
                      <td className="px-3 py-2 text-ink-muted">{integration.status}</td>
                      <td className="px-3 py-2 text-ink-muted">{integration.lastConnection}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-2xs text-ink-muted">No real connections or credentials are collected. These statuses are simulated.</p>
          </CardBody>
        </Card>
      )}

      {tab === 'data' && (
        <Card>
          <CardHeader title="Data management" subtitle="Synthetic dataset administration." />
          <CardBody className="space-y-3">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Dataset</th>
                    <th className="px-3 py-2">Records</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2">Updated</th>
                    <th className="px-3 py-2">Quality</th>
                    <th className="px-3 py-2">Module</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line last:border-0">
                    <td className="px-3 py-2 text-ink">activityRecords</td>
                    <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(activityRecords.length)}</td>
                    <td className="px-3 py-2 text-ink-muted">Synthetic activity records.</td>
                    <td className="px-3 py-2 text-ink-muted">2026-12-12</td>
                    <td className="px-3 py-2 text-ink-muted">Healthy</td>
                    <td className="px-3 py-2 text-ink-muted">Shared data</td>
                    <td className="px-3 py-2">
                      <Button size="sm" variant="ghost" onClick={() => {
                        const header = ['record_id', 'source_type', 'issue_category', 'ward', 'timestamp']
                        const rows = activityRecords.map((record) => [record.record_id, record.source_type, record.issue_category, record.ward, record.timestamp])
                        const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
                        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                        const url = URL.createObjectURL(blob)
                        const link = document.createElement('a')
                        link.href = url
                        link.download = 'activityRecords.csv'
                        link.click()
                        URL.revokeObjectURL(url)
                      }}>Export</Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Resetting demonstration data clears synthetic module data but keeps application configuration.
            </div>
            {!resetConfirm ? (
              <Button size="sm" variant="secondary" onClick={() => setResetConfirm(true)}>Reset demonstration data</Button>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={() => {
                  localStorage.removeItem('cp.reports')
                  localStorage.removeItem('cp.reportSchedules')
                  localStorage.removeItem('cp.dataSources')
                  localStorage.removeItem('cp.pipelines')
                  localStorage.removeItem('cp.pipelineExecutions')
                  localStorage.removeItem('cp.pipelineLogs')
                  localStorage.removeItem('cp.pipelineValidations')
                  setResetConfirm(false)
                }}>Confirm reset</Button>
                <Button size="sm" variant="secondary" onClick={() => setResetConfirm(false)}>Cancel</Button>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {tab === 'about' && (
        <Card>
          <CardHeader title="About and system information" subtitle="Application status." />
          <CardBody className="space-y-2 text-xs text-ink-muted">
            <p><span className="font-medium text-ink">Application:</span> Ground Reality</p>
            <p><span className="font-medium text-ink">Description:</span> Synthetic constituency intelligence prototype.</p>
            <p><span className="font-medium text-ink">Version:</span> 0.1.0</p>
            <p><span className="font-medium text-ink">Stage:</span> Frontend prototype</p>
            <p><span className="font-medium text-ink">Data environment:</span> Ground Reality – Synthetic Data Prototype</p>
            <p><span className="font-medium text-ink">Last configuration update:</span> {settings.updatedAt}</p>
            <p className="font-medium text-ink">Technology stack</p>
            <p>Frontend: React, TypeScript, Tailwind CSS, Recharts, React Router, Leaflet.</p>
            <p>Future backend: Python, FastAPI, PostgreSQL, PostGIS, Apache Airflow, Redis, NLP and LLM integrations.</p>
            <p className="text-2xs text-ink-faint">Future backend services are not connected.</p>
            <p className="font-medium text-ink">Available modules</p>
            <p>Command Center, Constituency Explorer, Issue Intelligence, AI Agent Center, Social Listening, News Intelligence, Complaint Analysis, Semantic Data Explorer, Geospatial Intelligence, Trend Analysis, Comparative Analytics, Reports & Insights, Data Sources, Data Pipelines, Settings.</p>
            <p className="font-medium text-ink">System status</p>
            <p>Frontend routes available. Synthetic data active. No backend connected.</p>
          </CardBody>
        </Card>
      )}
    </div>
  )
}