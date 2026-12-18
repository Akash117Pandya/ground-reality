import { useMemo, useState } from 'react'
import {
  Download,
  MessageSquare,
  Play,
  RotateCcw,
  Search,
  Trash2,
  BookOpen,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { constituencies } from '@/data/constituencies'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import {
  executeQuery,
  interpretQuery,
  semanticDatasets,
  semanticMetrics,
  type QueryExecutionResult,
  type SemanticQuery,
} from '@/utils/semanticDataExplorer'
import { useLocalStorage } from '@/hooks/useLocalStorage'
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
import { RealWorldQueryPanel } from '@/components/realworld/panels'
import { cn } from '@/utils/cn'

interface ConversationMessage {
  message_id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  query?: SemanticQuery
  result_id?: string
}

interface QueryHistoryItem {
  history_id: string
  question: string
  interpreted_intent: string
  executed_at: string
  constituency_id: string
  period: string
  result_status: string
  query: SemanticQuery
}

const SUGGESTED_QUESTIONS = [
  'What are the top three issues in Nandipur East?',
  'Which constituency has the highest water shortage reports?',
  'Show road-related complaints from the last 30 days.',
  'Compare complaint volumes across two constituencies.',
  'Which issues are increasing this month?',
  'Show areas with the highest traffic congestion reports.',
  'What are the most frequently discussed topics on social media?',
  'Which complaints have remained unresolved for the longest time?',
  'Compare news coverage and complaint volume for water supply issues.',
  'Show all emerging issues in the selected constituency.',
]

export default function SemanticDataExplorer() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ConversationMessage[]>([])
  const [currentResult, setCurrentResult] = useState<QueryExecutionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useLocalStorage<QueryHistoryItem[]>('cp.semanticQueryHistory', [])
  const [historySearch, setHistorySearch] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [showDictionary, setShowDictionary] = useState(false)
  const [selectedDataset, setSelectedDataset] = useState(semanticDatasets[0].dataset_id)
  const [selectedRecord, setSelectedRecord] = useState<any>(null)

  const filteredHistory = useMemo(() => {
    const query = historySearch.trim().toLowerCase()
    if (!query) return history
    return history.filter((item) => item.question.toLowerCase().includes(query))
  }, [history, historySearch])

  const selectedDatasetData = useMemo(() => semanticDatasets.find((dataset) => dataset.dataset_id === selectedDataset), [selectedDataset])

  const runQuery = async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed) return
    const timestamp = new Date().toISOString()
    setMessages((previous) => [...previous, { message_id: `M-${Date.now()}-u`, role: 'user', content: trimmed, timestamp }])
    setInput('')
    setLoading(true)
    const interpretation = interpretQuery(trimmed, selectedConstituencyId, range)
    const result = executeQuery(interpretation.query)
    if (interpretation.warnings.length > 0) result.warnings = [...new Set([...result.warnings, ...interpretation.warnings])]
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    setMessages((previous) => [
      ...previous,
      {
        message_id: `M-${Date.now()}-a`,
        role: 'assistant',
        content: result.summary,
        timestamp: new Date().toISOString(),
        query: interpretation.query,
        result_id: result.result_id,
      },
    ])
    setCurrentResult(result)
    setHistory((previous) => [
      {
        history_id: `H-${Date.now()}`,
        question: trimmed,
        interpreted_intent: interpretation.query.interpreted_intent,
        executed_at: new Date().toISOString(),
        constituency_id: interpretation.query.constituency_id,
        period: `${range.startKey} to ${range.endKey}`,
        result_status: result.status,
        query: interpretation.query,
      },
      ...previous,
    ].slice(0, 50))
    setLoading(false)
  }

  const reRunHistory = (item: QueryHistoryItem) => {
    runQuery(item.question)
    setShowHistory(false)
  }

  const deleteHistory = (id: string) => {
    setHistory((previous) => previous.filter((item) => item.history_id !== id))
  }

  const clearConversation = () => {
    setMessages([])
    setCurrentResult(null)
  }

  const newConversation = () => {
    clearConversation()
  }

  const exportCsv = () => {
    if (!currentResult || currentResult.rows.length === 0) return
    const header = currentResult.columns.map((column) => column.key)
    const rows = currentResult.rows.map((row) => header.map((key) => {
      const value = row[key]
      const text = String(value ?? '')
      return text.includes(',') ? `"${text.replace(/"/g, '""')}"` : text
    }))
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'semantic-query-results.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Semantic Data Explorer"
        description="Ask questions, explore unified data and discover insights across all constituency information sources."
        eyebrow={
          <>
            <Badge tone="outline">Intelligence</Badge>
            <Badge tone="accent">Core module · Stage 3</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<BookOpen size={14} />} onClick={() => setShowDictionary(true)}>
              Data dictionary
            </Button>
            <Button variant="secondary" size="sm" icon={<MessageSquare size={14} />} onClick={() => setShowHistory(true)}>
              Query history
            </Button>
            <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={newConversation}>
              New conversation
            </Button>
            <Button variant="secondary" size="sm" icon={<Trash2 size={14} />} onClick={clearConversation}>
              Clear conversation
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              Period: {range.label}
            </span>
          </>
        }
      />

      <RealWorldQueryPanel />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="min-h-[640px]">
          <CardHeader title="AI conversation" subtitle="Ask questions in ordinary English. Results are calculated from synthetic data." />
          <CardBody className="flex h-[640px] flex-col gap-3">
            <div className="flex-1 space-y-3 overflow-y-auto rounded-md border border-line bg-[#FBFCFE] p-3">
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-ink-muted">Ask anything about your constituency. The engine interprets the question, runs deterministic calculations and returns evidence-backed results.</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => runQuery(question)}
                        className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.message_id}
                    className={cn(
                      'max-w-[92%] rounded-md border p-3 text-sm',
                      message.role === 'user'
                        ? 'ml-auto border-accent/30 bg-accent-soft text-ink'
                        : 'border-line bg-white text-ink',
                    )}
                  >
                    <p className="text-2xs text-ink-faint">{message.role === 'user' ? 'You' : 'Semantic engine'} · {formatDateTime(message.timestamp)}</p>
                    <p className="mt-1">{message.content}</p>
                    {message.query && (
                      <div className="mt-2 rounded-md border border-line bg-[#FBFCFE] p-2 text-2xs text-ink-muted">
                        <p><span className="font-semibold text-ink">Intent:</span> {message.query.interpreted_intent}</p>
                        <p><span className="font-semibold text-ink">Constituency:</span> {message.query.constituency_id ? constituencies.find((item) => item.constituency_id === message.query!.constituency_id)?.constituency_name : 'All constituencies'}</p>
                        <p><span className="font-semibold text-ink">Categories:</span> {message.query.issue_categories.length ? message.query.issue_categories.join(', ') : 'All categories'}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
              {loading && (
                <div className="max-w-[92%] rounded-md border border-line bg-white p-3 text-sm text-ink-muted">
                  Executing deterministic query...
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    runQuery(input)
                  }
                }}
                placeholder="Ask anything about your constituency..."
                className="h-10 flex-1 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent"
              />
              <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={() => runQuery(input)} disabled={loading || !input.trim()}>
                Ask
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.slice(0, 4).map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => runQuery(question)}
                  className="rounded-full border border-line bg-white px-2.5 py-1 text-2xs text-ink-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {question}
                </button>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card className="min-h-[640px]">
          <CardHeader
            title="Analytical results"
            subtitle={currentResult ? currentResult.summary : 'Run a query to see calculated results.'}
            action={
              <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportCsv} disabled={!currentResult || currentResult.rows.length === 0}>
                Export CSV
              </Button>
            }
          />
          <CardBody className="h-[640px] space-y-4 overflow-y-auto">
            {!currentResult ? (
              <EmptyState title="No results yet" description="Ask a question or choose a suggested query." />
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={currentResult.status === 'success' ? 'success' : currentResult.status === 'empty' ? 'warning' : 'danger'}>
                    {currentResult.status}
                  </Badge>
                  <Badge tone="outline">Confidence {Math.round(currentResult.confidence * 100)}%</Badge>
                  <Badge tone="outline">{currentResult.interpreted.interpreted_intent}</Badge>
                </div>

                <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs">
                  <p className="font-semibold text-ink">Interpreted query</p>
                  <div className="mt-2 grid grid-cols-1 gap-1 text-ink-muted sm:grid-cols-2">
                    <p><span className="font-medium text-ink">Constituency:</span> {currentResult.interpreted.constituency_id ? constituencies.find((item) => item.constituency_id === currentResult.interpreted.constituency_id)?.constituency_name : 'All constituencies'}</p>
                    <p><span className="font-medium text-ink">Date range:</span> {currentResult.interpreted.date_range.startKey} to {currentResult.interpreted.date_range.endKey}</p>
                    <p><span className="font-medium text-ink">Categories:</span> {currentResult.interpreted.issue_categories.length ? currentResult.interpreted.issue_categories.join(', ') : 'All categories'}</p>
                    <p><span className="font-medium text-ink">Sources:</span> {Array.isArray(currentResult.interpreted.source_types) ? currentResult.interpreted.source_types.join(', ') : currentResult.interpreted.source_types}</p>
                    <p><span className="font-medium text-ink">Top N:</span> {currentResult.interpreted.top_n}</p>
                    <p><span className="font-medium text-ink">Aggregation:</span> {currentResult.interpreted.aggregation}</p>
                  </div>
                </div>

                {currentResult.warnings.length > 0 && (
                  <div className="rounded-md border border-warning/30 bg-warning-soft p-3 text-xs text-warning">
                    {currentResult.warnings.map((warning, index) => <p key={index}>{warning}</p>)}
                  </div>
                )}

                {currentResult.kpis.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {currentResult.kpis.map((kpi) => (
                      <KpiCard key={kpi.label} label={kpi.label} value={kpi.value} icon={<Search size={16} />} tone="info" tooltip="Calculated from the interpreted query." footnote="Synthetic data." />
                    ))}
                  </div>
                )}

                {currentResult.chart_type !== 'none' && currentResult.chart_data.length > 0 && (
                  <Card>
                    <CardHeader title="Query visualization" subtitle="Generated from the query result." />
                    <CardBody>
                      <div className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          {currentResult.chart_type === 'line' ? (
                            <LineChart data={currentResult.chart_data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                              <Tooltip />
                              <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} dot={false} />
                            </LineChart>
                          ) : (
                            <BarChart data={currentResult.chart_data} margin={{ top: 8, right: 8, left: 0, bottom: 30 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={45} />
                              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                              <Tooltip />
                              <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>
                    </CardBody>
                  </Card>
                )}

                {currentResult.rows.length > 0 && (
                  <Card>
                    <CardHeader title="Result table" subtitle="Calculated from synthetic records." />
                    <CardBody>
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                              {currentResult.columns.map((column) => (
                                <th key={column.key} className="px-3 py-2">{column.label}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {currentResult.rows.map((row, index) => (
                              <tr key={index} className="border-b border-line last:border-0">
                                {currentResult.columns.map((column) => (
                                  <td key={column.key} className="px-3 py-2 text-ink-muted">{String(row[column.key] ?? '')}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardBody>
                  </Card>
                )}

                <Card>
                  <CardHeader title="Supporting evidence" subtitle="Traceable synthetic records behind the answer." />
                  <CardBody>
                    {currentResult.supporting_records.length === 0 ? (
                      <EmptyState title="No supporting records" description="No records matched the query." />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                              <th className="px-3 py-2">Record ID</th>
                              <th className="px-3 py-2">Source module</th>
                              <th className="px-3 py-2">Category</th>
                              <th className="px-3 py-2">Geography</th>
                              <th className="px-3 py-2">Timestamp</th>
                              <th className="px-3 py-2">Related issue</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentResult.supporting_records.map((record) => (
                              <tr key={record.record_id} className="border-b border-line last:border-0">
                                <td className="px-3 py-2 font-mono text-2xs text-ink">
                                  <button type="button" className="hover:text-accent" onClick={() => setSelectedRecord(record)}>
                                    {record.record_id}
                                  </button>
                                </td>
                                <td className="px-3 py-2 text-ink-muted">{record.source_module}</td>
                                <td className="px-3 py-2 text-ink-muted">{record.category}</td>
                                <td className="px-3 py-2 text-ink-muted">{record.geographic}</td>
                                <td className="px-3 py-2 text-ink-muted">{formatDateTime(record.timestamp)}</td>
                                <td className="px-3 py-2 text-ink-muted">{record.related_issue_id}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardBody>
                </Card>

                <Card>
                  <CardHeader title="Data lineage" subtitle="How the answer was produced." />
                  <CardBody className="space-y-2 text-xs text-ink-muted">
                    <p><span className="font-medium text-ink">Datasets used:</span> {currentResult.lineage.datasets_used.join(', ') || 'None'}</p>
                    <p><span className="font-medium text-ink">Filters applied:</span> {currentResult.lineage.filters_applied.join('; ') || 'None'}</p>
                    <p><span className="font-medium text-ink">Transformations:</span> {currentResult.lineage.transformations.join(', ') || 'None'}</p>
                    <p><span className="font-medium text-ink">Aggregation:</span> {currentResult.lineage.aggregation_method}</p>
                    <p><span className="font-medium text-ink">Deduplication:</span> {currentResult.lineage.deduplication}</p>
                  </CardBody>
                </Card>

                <Card>
                  <CardHeader title="SQL preview" subtitle="Illustrative only. No SQL is executed in the browser." />
                  <CardBody>
                    <pre className="overflow-x-auto rounded-md border border-line bg-[#0F172A] p-3 text-xs text-slate-100">{currentResult.sql_preview}</pre>
                  </CardBody>
                </Card>
              </>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Semantic metrics" subtitle="Reusable metric definitions from the semantic layer." />
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                  <th className="px-3 py-2">Metric</th>
                  <th className="px-3 py-2">Definition</th>
                  <th className="px-3 py-2">Calculation</th>
                  <th className="px-3 py-2">Sources</th>
                </tr>
              </thead>
              <tbody>
                {semanticMetrics.map((metric) => (
                  <tr key={metric.metric_id} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 font-medium text-ink">{metric.metric_name}</td>
                    <td className="px-3 py-2 text-ink-muted">{metric.definition}</td>
                    <td className="px-3 py-2 text-ink-muted">{metric.calculation_method}</td>
                    <td className="px-3 py-2 text-ink-muted">{metric.applicable_sources.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <Modal open={showHistory} onClose={() => setShowHistory(false)} title="Query history" width="max-w-4xl" footer={<Button size="sm" onClick={() => setShowHistory(false)}>Close</Button>}>
        <div className="space-y-3">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              value={historySearch}
              onChange={(event) => setHistorySearch(event.target.value)}
              placeholder="Search query history"
              className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
            />
          </div>
          {filteredHistory.length === 0 ? (
            <EmptyState title="No history" description="Executed queries will appear here." />
          ) : (
            <div className="space-y-2">
              {filteredHistory.map((item) => (
                <div key={item.history_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.question}</p>
                      <p className="mt-1 text-2xs text-ink-muted">{item.interpreted_intent} · {item.constituency_id ? constituencies.find((c) => c.constituency_id === item.constituency_id)?.constituency_name : 'All constituencies'} · {formatDateTime(item.executed_at)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => reRunHistory(item)}>Re-run</Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteHistory(item.history_id)}>Delete</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <Modal open={showDictionary} onClose={() => setShowDictionary(false)} title="Data dictionary" width="max-w-5xl" footer={<Button size="sm" onClick={() => setShowDictionary(false)}>Close</Button>}>
        <div className="space-y-4">
          <Select value={selectedDataset} onChange={setSelectedDataset} options={semanticDatasets.map((dataset) => ({ value: dataset.dataset_id, label: dataset.dataset_name }))} size="sm" />
          {selectedDatasetData && (
            <div className="space-y-3">
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
                <p className="font-semibold text-ink">{selectedDatasetData.dataset_name}</p>
                <p className="mt-1">{selectedDatasetData.description}</p>
                <p className="mt-1">Source module: {selectedDatasetData.source_module}</p>
                <p className="mt-1">Record count: {formatNumber(selectedDatasetData.record_count)}</p>
                <p className="mt-1">Relationships: {selectedDatasetData.relationships.join(', ')}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                      <th className="px-3 py-2">Field</th>
                      <th className="px-3 py-2">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDatasetData.fields.map((field) => (
                      <tr key={field.name} className="border-b border-line last:border-0">
                        <td className="px-3 py-2 font-mono text-2xs text-ink">{field.name}</td>
                        <td className="px-3 py-2 text-ink-muted">{field.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={Boolean(selectedRecord)} onClose={() => setSelectedRecord(null)} title="Supporting record" width="max-w-2xl" footer={<Button size="sm" onClick={() => setSelectedRecord(null)}>Close</Button>}>
        {selectedRecord && (
          <div className="space-y-2 text-xs text-ink-muted">
            <p><span className="font-medium text-ink">Record ID:</span> {selectedRecord.record_id}</p>
            <p><span className="font-medium text-ink">Source module:</span> {selectedRecord.source_module}</p>
            <p><span className="font-medium text-ink">Category:</span> {selectedRecord.category}</p>
            <p><span className="font-medium text-ink">Geography:</span> {selectedRecord.geographic}</p>
            <p><span className="font-medium text-ink">Timestamp:</span> {formatDateTime(selectedRecord.timestamp)}</p>
            <p><span className="font-medium text-ink">Related issue:</span> {selectedRecord.related_issue_id}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}