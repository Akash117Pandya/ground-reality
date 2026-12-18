import { useMemo, useState } from 'react'
import { Play, Pause, RotateCcw, X, Search } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import {
  initialPipelines,
  pipelineStages,
  simulateExecution,
  dataQualityMetrics,
  transformationRows,
  lineageNodes,
  type Pipeline,
  type PipelineExecution,
  type LogEntry,
  type ValidationResult,
  type PipelineStage,
} from '@/utils/dataEngineering'
import { formatDateTime, formatNumber } from '@/utils/format'
import { Card, CardBody, CardHeader } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { KpiCard } from '@/components/common/KpiCard'
import { PageHeader } from '@/components/common/PageHeader'
import { Select } from '@/components/common/Select'
import { SimulatedBadge } from '@/components/common/StatusBadges'

const PIPELINE_STATUSES = ['Idle', 'Queued', 'Running', 'Completed', 'Failed', 'Paused', 'Cancelled']

export default function DataPipelines() {
  const [pipelines, setPipelines] = useLocalStorage<Pipeline[]>('cp.pipelines', initialPipelines)
  const [executions, setExecutions] = useLocalStorage<PipelineExecution[]>('cp.pipelineExecutions', [])
  const [logs, setLogs] = useLocalStorage<LogEntry[]>('cp.pipelineLogs', [])
  const [validations, setValidations] = useLocalStorage<ValidationResult[]>('cp.pipelineValidations', [])

  const [tab, setTab] = useState<'dashboard' | 'registry' | 'detail' | 'workflow' | 'history' | 'logs' | 'validation' | 'quality' | 'transformation' | 'lineage'>('dashboard')
  const [selectedPipelineId, setSelectedPipelineId] = useState(initialPipelines[0].pipeline_id)
  const [selectedExecutionId, setSelectedExecutionId] = useState('')
  const [selectedStage, setSelectedStage] = useState<PipelineStage | null>(null)
  const [logFilter, setLogFilter] = useState('all')
  const [execFilter, setExecFilter] = useState('all')
  const [execSearch, setExecSearch] = useState('')
  const [lineageSelected, setLineageSelected] = useState(lineageNodes[0].node_id)

  const selectedPipeline = pipelines.find((pipeline) => pipeline.pipeline_id === selectedPipelineId) ?? pipelines[0]
  const stages = pipelineStages(selectedPipeline.pipeline_id)

  const runPipeline = (pipeline: Pipeline) => {
    const result = simulateExecution(pipeline)
    setExecutions((previous) => [result.execution, ...previous])
    setLogs((previous) => [...result.logs, ...previous])
    setValidations((previous) => [...result.validations, ...previous])
    setPipelines((previous) => previous.map((item) => (item.pipeline_id === pipeline.pipeline_id ? {
      ...item,
      status: result.execution.status,
      last_execution: result.execution.completed_at,
      records_processed: result.execution.output_count,
      error_count: result.execution.failed_count,
    } : item)))
    setSelectedExecutionId(result.execution.execution_id)
  }

  const runAll = () => pipelines.forEach((pipeline) => runPipeline(pipeline))

  const pausePipeline = (id: string) => setPipelines((previous) => previous.map((pipeline) => (pipeline.pipeline_id === id ? { ...pipeline, status: 'Paused' } : pipeline)))
  const resumePipeline = (id: string) => setPipelines((previous) => previous.map((pipeline) => (pipeline.pipeline_id === id ? { ...pipeline, status: 'Idle' } : pipeline)))
  const retryPipeline = (id: string) => {
    const pipeline = pipelines.find((item) => item.pipeline_id === id)
    if (pipeline) runPipeline(pipeline)
  }
  const cancelPipeline = (id: string) => setPipelines((previous) => previous.map((pipeline) => (pipeline.pipeline_id === id ? { ...pipeline, status: 'Cancelled' } : pipeline)))

  const filteredExecutions = useMemo(() => {
    const query = execSearch.trim().toLowerCase()
    return executions.filter((execution) => {
      if (query && !execution.execution_id.toLowerCase().includes(query)) return false
      if (execFilter !== 'all' && execution.status !== execFilter) return false
      return true
    })
  }, [executions, execSearch, execFilter])

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (logFilter !== 'all' && log.level !== logFilter) return false
      if (selectedExecutionId && log.execution_id !== selectedExecutionId) return false
      return true
    })
  }, [logs, logFilter, selectedExecutionId])

  const successfulExecutions = executions.filter((execution) => execution.status === 'Completed').length
  const failedExecutions = executions.filter((execution) => execution.status === 'Failed').length
  const recordsProcessed = pipelines.reduce((sum, pipeline) => sum + pipeline.records_processed, 0)
  const avgDuration = pipelines.length ? Math.round(pipelines.reduce((sum, pipeline) => sum + pipeline.average_duration, 0) / pipelines.length) : 0

  const qualityBySource = [
    { source: 'Complaints', quality: 91 },
    { source: 'News', quality: 86 },
    { source: 'Social', quality: 89 },
    { source: 'Government', quality: 94 },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Data Pipelines"
        description="Monitor ingestion, validation, transformation and delivery workflows across Ground Reality."
        eyebrow={<><Badge tone="outline">Data Engineering</Badge><Badge tone="accent">Pipelines</Badge><SimulatedBadge /></>}
        actions={<Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runAll}>Run all pipelines</Button>}
      />

      <div className="flex flex-wrap gap-2">
        {(['dashboard', 'registry', 'detail', 'workflow', 'history', 'logs', 'validation', 'quality', 'transformation', 'lineage'] as const).map((item) => (
          <Button key={item} size="sm" variant={tab === item ? 'primary' : 'secondary'} onClick={() => setTab(item)}>{item}</Button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <KpiCard label="Total Pipelines" value={formatNumber(pipelines.length)} tooltip="Registered pipelines." icon={<Play size={16} />} footnote="Synthetic registry." />
            <KpiCard label="Active Pipelines" value={formatNumber(pipelines.filter((pipeline) => pipeline.status !== 'Paused' && pipeline.status !== 'Cancelled').length)} tone="success" tooltip="Active pipelines." icon={<Play size={16} />} footnote="Simulated." />
            <KpiCard label="Successful Executions" value={formatNumber(successfulExecutions)} tone="success" tooltip="Completed executions." icon={<Play size={16} />} footnote="Simulated." />
            <KpiCard label="Failed Executions" value={formatNumber(failedExecutions)} tone="danger" tooltip="Failed executions." icon={<Play size={16} />} footnote="Simulated." />
            <KpiCard label="Records Processed" value={formatNumber(recordsProcessed)} tone="info" tooltip="Processed records." icon={<Play size={16} />} footnote="Synthetic." />
            <KpiCard label="Average Execution Duration" value={`${avgDuration}s`} tone="accent" tooltip="Average duration." icon={<Play size={16} />} footnote="Simulated." />
          </div>
          <Card>
            <CardHeader title="Pipeline activity over time" subtitle="Synthetic execution counts." />
            <CardBody>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[{ name: 'Completed', value: successfulExecutions }, { name: 'Failed', value: failedExecutions }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#0F766E" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </>
      )}

      {tab === 'registry' && (
        <Card>
          <CardHeader title="Pipeline registry" subtitle="All configured pipelines." />
          <CardBody className="space-y-3">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Pipeline ID</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Sources</th>
                    <th className="px-3 py-2">Destination</th>
                    <th className="px-3 py-2">Frequency</th>
                    <th className="px-3 py-2">Last execution</th>
                    <th className="px-3 py-2">Next execution</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pipelines.map((pipeline) => (
                    <tr key={pipeline.pipeline_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{pipeline.pipeline_id}</td>
                      <td className="px-3 py-2 text-ink">{pipeline.pipeline_name}</td>
                      <td className="px-3 py-2 text-ink-muted">{pipeline.category}</td>
                      <td className="px-3 py-2 text-ink-muted">{pipeline.source_ids.join(', ')}</td>
                      <td className="px-3 py-2 text-ink-muted">{pipeline.destination_dataset}</td>
                      <td className="px-3 py-2 text-ink-muted">{pipeline.execution_frequency}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(pipeline.last_execution)}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(pipeline.next_execution)}</td>
                      <td className="px-3 py-2 text-ink-muted">{pipeline.status}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          <Button size="sm" variant="ghost" onClick={() => { setSelectedPipelineId(pipeline.pipeline_id); setTab('detail') }}>Open</Button>
                          <Button size="sm" variant="ghost" icon={<Play size={12} />} onClick={() => runPipeline(pipeline)}>Run</Button>
                          <Button size="sm" variant="ghost" icon={<Pause size={12} />} onClick={() => pausePipeline(pipeline.pipeline_id)}>Pause</Button>
                          <Button size="sm" variant="ghost" icon={<RotateCcw size={12} />} onClick={() => retryPipeline(pipeline.pipeline_id)}>Retry</Button>
                          <Button size="sm" variant="ghost" icon={<X size={12} />} onClick={() => cancelPipeline(pipeline.pipeline_id)}>Cancel</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'detail' && (
        <Card>
          <CardHeader title="Pipeline detail" subtitle={selectedPipeline.pipeline_name} />
          <CardBody className="space-y-3">
            <Select value={selectedPipelineId} onChange={setSelectedPipelineId} options={pipelines.map((pipeline) => ({ value: pipeline.pipeline_id, label: pipeline.pipeline_name }))} size="sm" />
            <div className="grid grid-cols-2 gap-2 text-xs text-ink-muted">
              <p><span className="font-medium text-ink">Pipeline ID:</span> {selectedPipeline.pipeline_id}</p>
              <p><span className="font-medium text-ink">Description:</span> {selectedPipeline.description}</p>
              <p><span className="font-medium text-ink">Sources:</span> {selectedPipeline.source_ids.join(', ')}</p>
              <p><span className="font-medium text-ink">Destination:</span> {selectedPipeline.destination_dataset}</p>
              <p><span className="font-medium text-ink">Frequency:</span> {selectedPipeline.execution_frequency}</p>
              <p><span className="font-medium text-ink">Status:</span> {selectedPipeline.status}</p>
              <p><span className="font-medium text-ink">Last run:</span> {formatDateTime(selectedPipeline.last_execution)}</p>
              <p><span className="font-medium text-ink">Average duration:</span> {selectedPipeline.average_duration}s</p>
              <p><span className="font-medium text-ink">Success rate:</span> {selectedPipeline.success_rate}%</p>
              <p><span className="font-medium text-ink">Records processed:</span> {formatNumber(selectedPipeline.records_processed)}</p>
              <p><span className="font-medium text-ink">Error count:</span> {selectedPipeline.error_count}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="primary" icon={<Play size={14} />} onClick={() => runPipeline(selectedPipeline)}>Run pipeline</Button>
              <Button size="sm" variant="secondary" onClick={() => pausePipeline(selectedPipeline.pipeline_id)}>Pause</Button>
              <Button size="sm" variant="secondary" onClick={() => resumePipeline(selectedPipeline.pipeline_id)}>Resume</Button>
              <Button size="sm" variant="secondary" onClick={() => retryPipeline(selectedPipeline.pipeline_id)}>Retry</Button>
              <Button size="sm" variant="secondary" onClick={() => cancelPipeline(selectedPipeline.pipeline_id)}>Cancel</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'workflow' && (
        <Card>
          <CardHeader title="Pipeline workflow" subtitle="Stages and execution status." />
          <CardBody className="space-y-3">
            <Select value={selectedPipelineId} onChange={setSelectedPipelineId} options={pipelines.map((pipeline) => ({ value: pipeline.pipeline_id, label: pipeline.pipeline_name }))} size="sm" />
            <div className="flex flex-col items-center gap-2">
              {stages.map((stage, index) => (
                <div key={stage.stage_id} className="w-full max-w-md">
                  <button type="button" onClick={() => setSelectedStage(stage)} className="w-full rounded-md border border-line bg-[#FBFCFE] p-3 text-left transition-colors hover:border-[#CFD8E4]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">{stage.stage_name}</span>
                      <span className="text-2xs text-ink-muted">{stage.status}</span>
                    </div>
                    <p className="mt-1 text-2xs text-ink-muted">Input {formatNumber(stage.input_count)} · Output {formatNumber(stage.output_count)}</p>
                  </button>
                  {index < stages.length - 1 && <div className="py-1 text-center text-ink-faint">↓</div>}
                </div>
              ))}
            </div>
            {selectedStage && (
              <div className="rounded-md border border-line bg-white p-3 text-xs text-ink-muted">
                <p className="font-medium text-ink">{selectedStage.stage_name}</p>
                <p>Input records: {formatNumber(selectedStage.input_count)}</p>
                <p>Output records: {formatNumber(selectedStage.output_count)}</p>
                <p>Processing duration: {selectedStage.duration}s</p>
                <p>Validation result: {selectedStage.validation_result}</p>
                <p>Stage status: {selectedStage.status}</p>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          <CardHeader title="Execution history" subtitle="Pipeline runs." />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
              <div className="relative">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input value={execSearch} onChange={(event) => setExecSearch(event.target.value)} placeholder="Search execution ID" className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent" />
              </div>
              <Select value={execFilter} onChange={setExecFilter} options={[{ value: 'all', label: 'All statuses' }, ...PIPELINE_STATUSES.map((status) => ({ value: status, label: status }))]} size="sm" />
              <Button size="sm" variant="secondary" onClick={() => setTab('logs')}>View logs</Button>
            </div>
            {filteredExecutions.length === 0 ? <EmptyState title="No executions" description="Run a pipeline to create history." /> : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Execution ID</th>
                      <th className="px-3 py-2">Pipeline</th>
                      <th className="px-3 py-2">Start</th>
                      <th className="px-3 py-2">End</th>
                      <th className="px-3 py-2">Duration</th>
                      <th className="px-3 py-2">Input</th>
                      <th className="px-3 py-2">Output</th>
                      <th className="px-3 py-2">Failed</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExecutions.map((execution) => (
                      <tr key={execution.execution_id} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{execution.execution_id}</td>
                        <td className="px-3 py-2 text-ink-muted">{execution.pipeline_name}</td>
                        <td className="px-3 py-2 text-ink-muted">{formatDateTime(execution.started_at)}</td>
                        <td className="px-3 py-2 text-ink-muted">{formatDateTime(execution.completed_at)}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{execution.duration}s</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(execution.input_count)}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(execution.output_count)}</td>
                        <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(execution.failed_count)}</td>
                        <td className="px-3 py-2 text-ink-muted">{execution.status}</td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            <Button size="sm" variant="ghost" onClick={() => { setSelectedExecutionId(execution.execution_id); setTab('logs') }}>Logs</Button>
                            <Button size="sm" variant="ghost" onClick={() => retryPipeline(execution.pipeline_id)}>Retry</Button>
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
      )}

      {tab === 'logs' && (
        <Card>
          <CardHeader title="Execution logs" subtitle="Detailed execution log viewer." />
          <CardBody className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Select value={logFilter} onChange={setLogFilter} options={[{ value: 'all', label: 'All levels' }, ...['INFO', 'WARNING', 'ERROR', 'DEBUG'].map((level) => ({ value: level, label: level }))]} size="sm" />
              <Select value={selectedExecutionId} onChange={setSelectedExecutionId} options={[{ value: '', label: 'All executions' }, ...executions.map((execution) => ({ value: execution.execution_id, label: execution.execution_id }))]} size="sm" />
            </div>
            <div className="max-h-96 overflow-auto rounded-md border border-line bg-[#0F172A] p-3 font-mono text-xs text-slate-100">
              {filteredLogs.length === 0 ? <p>No logs available.</p> : filteredLogs.map((log) => (
                <p key={log.log_id}>[{log.timestamp}] [{log.level}] [{log.stage}] {log.message} ({log.execution_id})</p>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'validation' && (
        <Card>
          <CardHeader title="Validation results" subtitle="Recent validation checks." />
          <CardBody>
            {validations.length === 0 ? <EmptyState title="No validations" description="Run a pipeline to generate validation results." /> : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Validation ID</th>
                      <th className="px-3 py-2">Execution ID</th>
                      <th className="px-3 py-2">Record ID</th>
                      <th className="px-3 py-2">Rule</th>
                      <th className="px-3 py-2">Severity</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {validations.map((validation) => (
                      <tr key={validation.validation_id} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{validation.validation_id}</td>
                        <td className="px-3 py-2 text-ink-muted">{validation.execution_id}</td>
                        <td className="px-3 py-2 text-ink-muted">{validation.record_id}</td>
                        <td className="px-3 py-2 text-ink-muted">{validation.validation_rule}</td>
                        <td className="px-3 py-2 text-ink-muted">{validation.severity}</td>
                        <td className="px-3 py-2 text-ink-muted">{validation.status}</td>
                        <td className="px-3 py-2 text-ink-muted">{validation.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {tab === 'quality' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <KpiCard label="Overall Quality Score" value="92%" tooltip="Synthetic quality score." icon={<Play size={16} />} footnote="Transparent calculation." />
            <KpiCard label="Valid Records" value={formatNumber(dataQualityMetrics[1].metric_value)} tone="success" tooltip="Valid records." icon={<Play size={16} />} footnote="Synthetic." />
            <KpiCard label="Invalid Records" value={formatNumber(dataQualityMetrics[2].metric_value)} tone="danger" tooltip="Invalid records." icon={<Play size={16} />} footnote="Synthetic." />
            <KpiCard label="Duplicate Candidates" value={formatNumber(dataQualityMetrics[3].metric_value)} tone="warning" tooltip="Duplicate candidates." icon={<Play size={16} />} footnote="Not removed." />
            <KpiCard label="Missing Values" value={formatNumber(dataQualityMetrics[4].metric_value)} tone="warning" tooltip="Missing values." icon={<Play size={16} />} footnote="Synthetic." />
            <KpiCard label="Unmapped Records" value={formatNumber(dataQualityMetrics[5].metric_value)} tone="danger" tooltip="Unmapped records." icon={<Play size={16} />} footnote="Synthetic." />
          </div>
          <Card>
            <CardHeader title="Quality by source" subtitle="Synthetic quality scores." />
            <CardBody>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={qualityBySource}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="source" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="quality" fill="#1D4ED8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Quality issues" subtitle="Synthetic issue list." />
            <CardBody>
              <p className="text-xs text-ink-muted">Missing required fields, invalid timestamps, invalid geographic references, duplicate candidates and schema mismatches.</p>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'transformation' && (
        <Card>
          <CardHeader title="Transformation monitoring" subtitle="Raw to analytical record counts." />
          <CardBody>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Stage</th>
                    <th className="px-3 py-2">Input</th>
                    <th className="px-3 py-2">Output</th>
                    <th className="px-3 py-2">Excluded</th>
                    <th className="px-3 py-2">Rule</th>
                    <th className="px-3 py-2">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {transformationRows.map((row) => (
                    <tr key={row.stage} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 text-ink">{row.stage}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.input)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.output)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{formatNumber(row.excluded)}</td>
                      <td className="px-3 py-2 text-ink-muted">{row.rule}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(row.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'lineage' && (
        <Card>
          <CardHeader title="Data lineage explorer" subtitle="Source to report flow." />
          <CardBody className="space-y-3">
            <Select value={lineageSelected} onChange={setLineageSelected} options={lineageNodes.map((node) => ({ value: node.node_id, label: node.node_name }))} size="sm" />
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              {lineageNodes.map((node, index) => (
                <div key={node.node_id} className="flex items-center gap-2">
                  <span className={cnLineage(node.node_id === lineageSelected)}>{node.node_name}</span>
                  {index < lineageNodes.length - 1 && <span>→</span>}
                </div>
              ))}
            </div>
            {lineageNodes.find((node) => node.node_id === lineageSelected) && (
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
                {(() => {
                  const node = lineageNodes.find((item) => item.node_id === lineageSelected)!
                  return (
                    <>
                      <p className="font-medium text-ink">{node.node_name}</p>
                      <p>Type: {node.node_type}</p>
                      <p>Upstream: {node.upstream.join(', ') || 'None'}</p>
                      <p>Downstream: {node.downstream.join(', ') || 'None'}</p>
                      <p>Last updated: {formatDateTime(node.last_updated)}</p>
                      <p>Quality status: {node.quality_status}</p>
                    </>
                  )
                })()}
              </div>
            )}
            <p className="text-xs text-ink-muted">Downstream consumers include Constituency Explorer, Trend Analysis, Complaint Analysis, Report Data Preparation and Reports & Insights.</p>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

function cnLineage(active: boolean): string {
  return active ? 'rounded-md border border-accent bg-accent/10 px-2 py-1 text-ink' : 'rounded-md border border-line bg-white px-2 py-1 text-ink'
}