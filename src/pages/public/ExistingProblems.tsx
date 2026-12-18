import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LayoutGrid, List, MapPin, Search } from 'lucide-react'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { formatDate, formatNumber } from '@/utils/format'
import { useReportingState } from '@/utils/reporting/store'
import { CLUSTER_STATUS_LABEL, publicIssues, type PublicIssue } from '@/utils/reporting/publicData'

const selectClass =
  'h-9 w-full rounded-md border border-line bg-white px-2 text-sm text-ink outline-none focus:border-accent'

function statusTone(status: PublicIssue['status']): 'success' | 'info' | 'warning' | 'neutral' {
  if (status === 'resolved' || status === 'closed') return 'success'
  if (status === 'in_progress') return 'info'
  if (status === 'monitoring') return 'warning'
  return 'neutral'
}

function IssueCard({ issue }: { issue: PublicIssue }) {
  return (
    <Link
      to={`/existing-problems/${issue.issue_id}`}
      className="flex h-full flex-col rounded-card border border-line bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-[#D5DEEA] hover:shadow-raised"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="outline">{issue.category}</Badge>
        <Badge tone={statusTone(issue.status)}>{CLUSTER_STATUS_LABEL[issue.status]}</Badge>
      </div>
      <p className="mt-2 text-sm font-semibold leading-5 text-ink">{issue.issue_title}</p>
      <p className="mt-1 line-clamp-3 text-xs leading-5 text-ink-muted">{issue.description_summary}</p>
      <p className="mt-2 flex items-start gap-1.5 text-2xs text-ink-faint">
        <MapPin size={12} className="mt-0.5 shrink-0 text-accent" />
        {issue.general_location}
      </p>
      <div className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-2 text-2xs text-ink-muted">
        <span>
          <span className="block font-semibold tabular-nums text-ink">{formatNumber(issue.total_linked_reports)}</span>
          reports
        </span>
        <span>
          <span className="block text-ink">{formatDate(issue.first_reported_at)}</span>
          first
        </span>
        <span>
          <span className="block text-ink">{formatDate(issue.latest_reported_at)}</span>
          updated
        </span>
      </div>
      <span className="mt-2 font-mono text-[10px] text-ink-faint">{issue.issue_id}</span>
    </Link>
  )
}

export default function ExistingProblems() {
  const state = useReportingState()
  const issues = useMemo(() => publicIssues(state), [state])
  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState('all')
  const [districtFilter, setDistrictFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')
  const [acFilter, setAcFilter] = useState('all')
  const [wardFilter, setWardFilter] = useState('all')
  const [localityFilter, setLocalityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [rangeFilter, setRangeFilter] = useState('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort()

  const states = unique(issues.map((issue) => issue.state))
  const districts = unique(issues.filter((issue) => stateFilter === 'all' || issue.state === stateFilter).map((issue) => issue.district))
  const cities = unique(
    issues
      .filter((issue) => stateFilter === 'all' || issue.state === stateFilter)
      .filter((issue) => districtFilter === 'all' || issue.district === districtFilter)
      .map((issue) => issue.city),
  )
  const assemblies = unique(issues.map((issue) => issue.assembly_constituency))
  const wards = unique(issues.map((issue) => issue.ward))
  const localities = unique(issues.map((issue) => issue.locality))
  const categories = unique(issues.map((issue) => issue.category))
  const statuses = unique(issues.map((issue) => issue.status))

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const cutoff =
      rangeFilter === 'all'
        ? null
        : Date.now() - Number(rangeFilter) * 86_400_000
    return issues.filter((issue) => {
      if (stateFilter !== 'all' && issue.state !== stateFilter) return false
      if (districtFilter !== 'all' && issue.district !== districtFilter) return false
      if (cityFilter !== 'all' && issue.city !== cityFilter) return false
      if (acFilter !== 'all' && issue.assembly_constituency !== acFilter) return false
      if (wardFilter !== 'all' && issue.ward !== wardFilter) return false
      if (localityFilter !== 'all' && issue.locality !== localityFilter) return false
      if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false
      if (statusFilter !== 'all' && issue.status !== statusFilter) return false
      if (cutoff !== null && Date.parse(issue.latest_reported_at) < cutoff) return false
      if (query) {
        const haystack = `${issue.issue_title} ${issue.description_summary} ${issue.issue_id} ${issue.general_location} ${issue.category}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [issues, search, stateFilter, districtFilter, cityFilter, acFilter, wardFilter, localityFilter, categoryFilter, statusFilter, rangeFilter])

  const resetFilters = () => {
    setSearch('')
    setStateFilter('all')
    setDistrictFilter('all')
    setCityFilter('all')
    setAcFilter('all')
    setWardFilter('all')
    setLocalityFilter('all')
    setCategoryFilter('all')
    setStatusFilter('all')
    setRangeFilter('all')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Problems Reported in Your Area"
        description="Explore public issues without signing in. Every issue shows only approved public information."
        eyebrow={<><Badge tone="outline">Citizen portal</Badge><Badge tone="accent">Public issues</Badge></>}
        actions={
          <Link to="/report-problem">
            <Button variant="primary" size="sm" icon={<ArrowRight size={14} />}>
              Report a Problem
            </Button>
          </Link>
        }
      />

      <div className="rounded-card border border-line bg-white p-4 shadow-card">
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search issues, locations or reference IDs"
            className="h-10 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-5">
          <select value={stateFilter} onChange={(event) => { setStateFilter(event.target.value); setDistrictFilter('all'); setCityFilter('all') }} className={selectClass} aria-label="State">
            <option value="all">All states</option>
            {states.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={districtFilter} onChange={(event) => { setDistrictFilter(event.target.value); setCityFilter('all') }} className={selectClass} aria-label="District">
            <option value="all">All districts</option>
            {districts.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} className={selectClass} aria-label="City or town">
            <option value="all">All cities</option>
            {cities.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={acFilter} onChange={(event) => setAcFilter(event.target.value)} className={selectClass} aria-label="Assembly constituency">
            <option value="all">All constituencies</option>
            {assemblies.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={wardFilter} onChange={(event) => setWardFilter(event.target.value)} className={selectClass} aria-label="Ward">
            <option value="all">All wards</option>
            {wards.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={localityFilter} onChange={(event) => setLocalityFilter(event.target.value)} className={selectClass} aria-label="Locality">
            <option value="all">All localities</option>
            {localities.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className={selectClass} aria-label="Category">
            <option value="all">All categories</option>
            {categories.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={selectClass} aria-label="Status">
            <option value="all">All statuses</option>
            {statuses.map((value) => <option key={value} value={value}>{CLUSTER_STATUS_LABEL[value as PublicIssue['status']]}</option>)}
          </select>
          <select value={rangeFilter} onChange={(event) => setRangeFilter(event.target.value)} className={selectClass} aria-label="Date range">
            <option value="all">Any date</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <Button size="sm" variant="secondary" onClick={resetFilters}>
            Clear filters
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink-muted">
            {formatNumber(filtered.length)} public {filtered.length === 1 ? 'issue' : 'issues'} found
          </p>
          <div className="inline-flex rounded-md border border-line bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs ${view === 'grid' ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink'}`}
            >
              <LayoutGrid size={13} /> Cards
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs ${view === 'list' ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink'}`}
            >
              <List size={13} /> List
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-card border border-line bg-white p-6 shadow-card">
          <EmptyState
            title="No public issues match these filters"
            description="Change the location, category or date filters. You can also report a new problem."
          />
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((issue) => <IssueCard key={issue.issue_id} issue={issue} />)}
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-[#FBFCFE] text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2.5">Issue</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Location</th>
                  <th className="px-3 py-2.5">Reports</th>
                  <th className="px-3 py-2.5">First reported</th>
                  <th className="px-3 py-2.5">Latest activity</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((issue) => (
                  <tr key={issue.issue_id} className="border-b border-line last:border-0">
                    <td className="px-3 py-2.5">
                      <span className="block font-medium text-ink">{issue.issue_title}</span>
                      <span className="font-mono text-[10px] text-ink-faint">{issue.issue_id}</span>
                    </td>
                    <td className="px-3 py-2.5 text-ink-muted">{issue.category}</td>
                    <td className="px-3 py-2.5 text-ink-muted">{issue.general_location}</td>
                    <td className="px-3 py-2.5 tabular-nums text-ink">{formatNumber(issue.total_linked_reports)}</td>
                    <td className="px-3 py-2.5 text-ink-muted">{formatDate(issue.first_reported_at)}</td>
                    <td className="px-3 py-2.5 text-ink-muted">{formatDate(issue.latest_reported_at)}</td>
                    <td className="px-3 py-2.5"><Badge tone={statusTone(issue.status)}>{CLUSTER_STATUS_LABEL[issue.status]}</Badge></td>
                    <td className="px-3 py-2.5">
                      <Link to={`/existing-problems/${issue.issue_id}`} className="font-medium text-accent hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-2xs text-ink-faint">
        Public pages show approved information only: issue title, category, general location, status and report counts.
        Reporter identities, contact details, addresses and internal notes are never shown.
      </p>
    </div>
  )
}
