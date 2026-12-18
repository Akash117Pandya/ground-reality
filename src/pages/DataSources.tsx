import { useMemo, useState } from 'react'
import { Database, Plus, Search, Trash2 } from 'lucide-react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import {
  initialDataSources,
  sourceFields,
  type DataSource,
  type SourceField,
} from '@/utils/dataEngineering'
import { formatDateTime, formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'

const SOURCE_CATEGORIES = ['Government Open Data', 'Citizen Complaint Portals', 'Local News Sources', 'Public Social Media Data', 'Geographic Data', 'Internal Data Uploads', 'Reference Datasets']
const SOURCE_TYPES = ['REST API', 'CSV Upload', 'Excel Upload', 'JSON', 'Database', 'Public Dataset', 'Manual Entry']
const DATA_FORMATS = ['JSON', 'CSV', 'Excel', 'GeoJSON', 'Database table']
const UPDATE_FREQUENCIES = ['Hourly', 'Daily', 'Weekly', 'Monthly', 'Manual', 'Every 4 hours']

export default function DataSources() {
  const [sources, setSources] = useLocalStorage<DataSource[]>('cp.dataSources', initialDataSources)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [healthFilter, setHealthFilter] = useState('all')
  const [selectedSource, setSelectedSource] = useState<DataSource | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<DataSource | null>(null)
  const [schemaSource, setSchemaSource] = useState<DataSource | null>(null)

  const [form, setForm] = useState<Partial<DataSource>>({
    source_name: '',
    description: '',
    source_category: SOURCE_CATEGORIES[0],
    source_type: SOURCE_TYPES[0],
    data_format: DATA_FORMATS[0],
    geographic_coverage: '',
    update_frequency: UPDATE_FREQUENCIES[0],
    source_url: '',
    expected_schema: [],
  })

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return sources.filter((source) => {
      if (query && !source.source_name.toLowerCase().includes(query) && !source.source_id.toLowerCase().includes(query)) return false
      if (categoryFilter !== 'all' && source.source_category !== categoryFilter) return false
      if (healthFilter !== 'all' && source.health_status !== healthFilter) return false
      return true
    })
  }, [sources, search, categoryFilter, healthFilter])

  const totalRecords = sources.reduce((sum, source) => sum + source.record_count, 0)
  const active = sources.filter((source) => source.health_status === 'Healthy').length
  const inactive = sources.filter((source) => source.health_status === 'Inactive').length
  const failed = sources.filter((source) => source.health_status === 'Failed').length
  const lastSync = sources.map((source) => source.last_sync).sort().reverse()[0] ?? ''

  const openAdd = () => {
    setEditing(null)
    setForm({
      source_name: '',
      description: '',
      source_category: SOURCE_CATEGORIES[0],
      source_type: SOURCE_TYPES[0],
      data_format: DATA_FORMATS[0],
      geographic_coverage: '',
      update_frequency: UPDATE_FREQUENCIES[0],
      source_url: '',
      expected_schema: [],
    })
    setFormOpen(true)
  }

  const openEdit = (source: DataSource) => {
    setEditing(source)
    setForm({ ...source })
    setFormOpen(true)
  }

  const saveForm = () => {
    if (!form.source_name || !form.description || !form.geographic_coverage) return
    if (editing) {
      setSources((previous) => previous.map((source) => (source.source_id === editing.source_id ? { ...source, ...form } as DataSource : source)))
    } else {
      const newSource: DataSource = {
        source_id: `SRC-${String(sources.length + 1).padStart(3, '0')}`,
        source_name: form.source_name!,
        description: form.description!,
        source_category: form.source_category ?? SOURCE_CATEGORIES[0],
        source_type: form.source_type ?? SOURCE_TYPES[0],
        geographic_coverage: form.geographic_coverage!,
        update_frequency: form.update_frequency ?? UPDATE_FREQUENCIES[0],
        data_format: form.data_format ?? DATA_FORMATS[0],
        last_sync: new Date().toISOString(),
        record_count: 0,
        health_status: 'Pending Configuration',
        data_owner: 'Data Governance Team',
        source_url: form.source_url ?? '',
        expected_schema: (form.expected_schema ?? []).length ? (form.expected_schema as string[]) : ['record_id', 'constituency_id', 'timestamp'],
        linked_pipeline: 'Not linked',
        linked_dataset: 'pending_dataset',
        data_quality_score: 0,
      }
      setSources((previous) => [newSource, ...previous])
    }
    setFormOpen(false)
  }

  const disableSource = (id: string) => setSources((previous) => previous.map((source) => (source.source_id === id ? { ...source, health_status: 'Inactive' } : source)))
  const deleteSource = (id: string) => setSources((previous) => previous.filter((source) => source.source_id !== id))
  const testSource = (id: string) => setSources((previous) => previous.map((source) => (source.source_id === id ? { ...source, health_status: 'Healthy', last_sync: new Date().toISOString() } : source)))

  const fieldsFor = (source: DataSource): SourceField[] => sourceFields[source.source_id] ?? [
    { field_name: 'record_id', data_type: 'string', nullable: false, example_value: 'REC-001', description: 'Record identifier', required: true, validation_status: 'Valid' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Data Sources"
        description="Manage, monitor and validate the information sources powering Ground Reality."
        eyebrow={<><Badge tone="outline">Data Engineering</Badge><Badge tone="accent">Sources</Badge><SimulatedBadge /></>}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Data Sources" value={formatNumber(sources.length)} tooltip="Registered sources." icon={<Database size={16} />} footnote="Synthetic registry." />
        <KpiCard label="Active Sources" value={formatNumber(active)} tone="success" tooltip="Healthy sources." icon={<Database size={16} />} footnote="Simulated health." />
        <KpiCard label="Inactive Sources" value={formatNumber(inactive)} tone="warning" tooltip="Inactive sources." icon={<Database size={16} />} footnote="Simulated health." />
        <KpiCard label="Failed Sources" value={formatNumber(failed)} tone="danger" tooltip="Failed sources." icon={<Database size={16} />} footnote="Simulated health." />
        <KpiCard label="Total Records Available" value={formatNumber(totalRecords)} tone="info" tooltip="Records across sources." icon={<Database size={16} />} footnote="Synthetic counts." />
        <KpiCard label="Last Successful Sync" value={lastSync ? formatDateTime(lastSync) : 'None'} tone="accent" tooltip="Most recent sync." icon={<Database size={16} />} footnote="Simulated." />
      </div>

      <Card>
        <CardHeader title="Source registry" subtitle="Searchable and filterable source list." action={<Button size="sm" icon={<Plus size={14} />} onClick={openAdd}>Add source</Button>} />
        <CardBody className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search source name or ID" className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent" />
            </div>
            <Select value={categoryFilter} onChange={setCategoryFilter} options={[{ value: 'all', label: 'All categories' }, ...SOURCE_CATEGORIES.map((item) => ({ value: item, label: item }))]} size="sm" />
            <Select value={healthFilter} onChange={setHealthFilter} options={[{ value: 'all', label: 'All health statuses' }, ...['Healthy', 'Warning', 'Failed', 'Inactive', 'Pending Configuration'].map((item) => ({ value: item, label: item }))]} size="sm" />
          </div>
          {filtered.length === 0 ? <EmptyState title="No sources" description="Add a source to begin." /> : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Source ID</th>
                    <th className="px-3 py-2">Source Name</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Coverage</th>
                    <th className="px-3 py-2">Frequency</th>
                    <th className="px-3 py-2">Last Sync</th>
                    <th className="px-3 py-2">Records</th>
                    <th className="px-3 py-2">Health</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((source) => (
                    <tr key={source.source_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{source.source_id}</td>
                      <td className="px-3 py-2 text-ink">{source.source_name}</td>
                      <td className="px-3 py-2 text-ink-muted">{source.source_category}</td>
                      <td className="px-3 py-2 text-ink-muted">{source.source_type}</td>
                      <td className="px-3 py-2 text-ink-muted">{source.geographic_coverage}</td>
                      <td className="px-3 py-2 text-ink-muted">{source.update_frequency}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(source.last_sync)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(source.record_count)}</td>
                      <td className="px-3 py-2 text-ink-muted">{source.health_status}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          <Button size="sm" variant="ghost" onClick={() => { setSelectedSource(source); setDetailOpen(true) }}>Details</Button>
                          <Button size="sm" variant="ghost" onClick={() => openEdit(source)}>Edit</Button>
                          <Button size="sm" variant="ghost" onClick={() => disableSource(source.source_id)}>Disable</Button>
                          <Button size="sm" variant="ghost" onClick={() => testSource(source.source_id)}>Test</Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteSource(source.source_id)}><Trash2 size={12} /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Source schema explorer" subtitle="Inspect fields and validation status." />
          <CardBody className="space-y-3">
            <Select value={schemaSource?.source_id ?? ''} onChange={(value) => setSchemaSource(sources.find((item) => item.source_id === value) ?? null)} options={[{ value: '', label: 'Select source' }, ...sources.map((item) => ({ value: item.source_id, label: item.source_name }))]} size="sm" />
            {schemaSource ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Field</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Nullable</th>
                      <th className="px-3 py-2">Required</th>
                      <th className="px-3 py-2">Example</th>
                      <th className="px-3 py-2">Validation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fieldsFor(schemaSource).map((field) => (
                      <tr key={field.field_name} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 text-ink">{field.field_name}</td>
                        <td className="px-3 py-2 text-ink-muted">{field.data_type}</td>
                        <td className="px-3 py-2 text-ink-muted">{field.nullable ? 'Yes' : 'No'}</td>
                        <td className="px-3 py-2 text-ink-muted">{field.required ? 'Yes' : 'No'}</td>
                        <td className="px-3 py-2 text-ink-muted">{field.example_value}</td>
                        <td className="px-3 py-2 text-ink-muted">{field.validation_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState title="No source selected" description="Select a source to inspect its schema." />}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Source quality summary" subtitle="Synthetic validation summary." />
          <CardBody className="space-y-2 text-xs text-ink-muted">
            <p>Total records inspected: {formatNumber(totalRecords)}</p>
            <p>Valid records: {formatNumber(Math.round(totalRecords * 0.94))}</p>
            <p>Invalid records: {formatNumber(Math.round(totalRecords * 0.06))}</p>
            <p>Missing values: {formatNumber(11)}</p>
            <p>Duplicate candidates: {formatNumber(7)}</p>
            <p>Unmapped geographic records: {formatNumber(5)}</p>
            <p>Schema mismatch count: {formatNumber(2)}</p>
          </CardBody>
        </Card>
      </div>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title={selectedSource?.source_name ?? 'Source details'} width="max-w-2xl">
        {selectedSource && (
          <div className="space-y-3 text-sm text-ink-muted">
            <p>{selectedSource.description}</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <p><span className="font-medium text-ink">Source ID:</span> {selectedSource.source_id}</p>
              <p><span className="font-medium text-ink">Category:</span> {selectedSource.source_category}</p>
              <p><span className="font-medium text-ink">Type:</span> {selectedSource.source_type}</p>
              <p><span className="font-medium text-ink">Coverage:</span> {selectedSource.geographic_coverage}</p>
              <p><span className="font-medium text-ink">Format:</span> {selectedSource.data_format}</p>
              <p><span className="font-medium text-ink">Frequency:</span> {selectedSource.update_frequency}</p>
              <p><span className="font-medium text-ink">Last sync:</span> {formatDateTime(selectedSource.last_sync)}</p>
              <p><span className="font-medium text-ink">Record count:</span> {formatNumber(selectedSource.record_count)}</p>
              <p><span className="font-medium text-ink">Health:</span> {selectedSource.health_status}</p>
              <p><span className="font-medium text-ink">Owner:</span> {selectedSource.data_owner}</p>
              <p><span className="font-medium text-ink">Quality score:</span> {selectedSource.data_quality_score}</p>
              <p><span className="font-medium text-ink">Linked pipeline:</span> {selectedSource.linked_pipeline}</p>
              <p><span className="font-medium text-ink">Linked dataset:</span> {selectedSource.linked_dataset}</p>
            </div>
            <div>
              <p className="font-medium text-ink">Available fields</p>
              <p>{selectedSource.expected_schema.join(', ')}</p>
            </div>
            <div>
              <p className="font-medium text-ink">Validation rules</p>
              <p>Required fields, timestamp validity, geographic reference validity and schema match.</p>
            </div>
            <div>
              <p className="font-medium text-ink">Source activity history</p>
              <p>Simulated sync activity generated for demonstration.</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit data source' : 'Add data source'} width="max-w-2xl">
        <div className="space-y-3">
          <input value={form.source_name ?? ''} onChange={(event) => setForm((previous) => ({ ...previous, source_name: event.target.value }))} placeholder="Source name" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
          <textarea value={form.description ?? ''} onChange={(event) => setForm((previous) => ({ ...previous, description: event.target.value }))} placeholder="Description" className="min-h-[70px] w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
          <Select value={form.source_category ?? SOURCE_CATEGORIES[0]} onChange={(value) => setForm((previous) => ({ ...previous, source_category: value }))} options={SOURCE_CATEGORIES.map((item) => ({ value: item, label: item }))} size="sm" />
          <Select value={form.source_type ?? SOURCE_TYPES[0]} onChange={(value) => setForm((previous) => ({ ...previous, source_type: value }))} options={SOURCE_TYPES.map((item) => ({ value: item, label: item }))} size="sm" />
          <Select value={form.data_format ?? DATA_FORMATS[0]} onChange={(value) => setForm((previous) => ({ ...previous, data_format: value }))} options={DATA_FORMATS.map((item) => ({ value: item, label: item }))} size="sm" />
          <input value={form.geographic_coverage ?? ''} onChange={(event) => setForm((previous) => ({ ...previous, geographic_coverage: event.target.value }))} placeholder="Geographic coverage" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
          <Select value={form.update_frequency ?? UPDATE_FREQUENCIES[0]} onChange={(value) => setForm((previous) => ({ ...previous, update_frequency: value }))} options={UPDATE_FREQUENCIES.map((item) => ({ value: item, label: item }))} size="sm" />
          <input value={form.source_url ?? ''} onChange={(event) => setForm((previous) => ({ ...previous, source_url: event.target.value }))} placeholder="Source URL (optional)" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
          <input value={(form.expected_schema ?? []).join(', ')} onChange={(event) => setForm((previous) => ({ ...previous, expected_schema: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) }))} placeholder="Expected schema (comma separated)" className="h-9 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent" />
          <Button variant="primary" size="sm" onClick={saveForm}>Save source</Button>
        </div>
      </Modal>
    </div>
  )
}