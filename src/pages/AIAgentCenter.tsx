import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Bot,
  CalendarClock,
  CheckCircle2,
  Cpu,
  Database,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Workflow,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { activityRecords, SIMULATED_NOW_ISO } from '@/data/activity'
import { resolveDashboardRange } from '@/utils/dashboardMetrics'
import {
  AGENT_DEFINITIONS,
  WORKFLOW_STAGES,
  agentName,
  contextRecords,
  nextScheduleDate,
  runAgentSimulation,
  type ActivityEvent,
  type AgentExecution,
  type AgentId,
  type AgentInsight,
  type AgentSchedule,
  type AgentStatus,
  type WorkflowStage,
} from '@/utils/agentCenter'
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
import { cn } from '@/utils/cn'

const STATUS_TONE: Record<AgentStatus, 'neutral' | 'info' | 'accent' | 'success' | 'danger' | 'warning'> = {
  idle: 'neutral',
  queued: 'info',
  running: 'accent',
  completed: 'success',
  failed: 'danger',
  paused: 'warning',
}

const STATUS_LABEL: Record<AgentStatus, string> = {
  idle: 'Idle',
  queued: 'Queued',
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
  paused: 'Paused',
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

function agentStatusesInitial(): Record<AgentId, AgentStatus> {
  return Object.fromEntries(AGENT_DEFINITIONS.map((agent) => [agent.id, 'idle'])) as Record<AgentId, AgentStatus>
}

function workflowInitial(): WorkflowStage[] {
  return WORKFLOW_STAGES.map((stage) => ({
    ...stage,
    status: 'idle',
    records_processed: 0,
    duration_ms: null,
  }))
}

export default function AIAgentCenter() {
  const { selectedConstituencyId, selectedDateRange, customRange } = useApp()
  const range = resolveDashboardRange(selectedDateRange, customRange)
  const records = useMemo(
    () => contextRecords(activityRecords, selectedConstituencyId, { startKey: range.startKey, endKey: range.endKey }),
    [selectedConstituencyId, range.startKey, range.endKey],
  )

  const [executions, setExecutions] = useLocalStorage<AgentExecution[]>('cp.agentExecutions', [])
  const [insights, setInsights] = useLocalStorage<AgentInsight[]>('cp.agentInsights', [])
  const [schedules, setSchedules] = useLocalStorage<AgentSchedule[]>('cp.agentSchedules', [])
  const [activityEvents, setActivityEvents] = useLocalStorage<ActivityEvent[]>('cp.agentActivity', [])

  const [agentStatuses, setAgentStatuses] = useState<Record<AgentId, AgentStatus>>(agentStatusesInitial)
  const [orchestratorStatus, setOrchestratorStatus] = useState<AgentStatus>('idle')
  const [workflow, setWorkflow] = useState<WorkflowStage[]>(workflowInitial)
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>('news')
  const [detailAgentId, setDetailAgentId] = useState<AgentId | null>(null)
  const [selectedExecution, setSelectedExecution] = useState<AgentExecution | null>(null)
  const [supportingInsight, setSupportingInsight] = useState<AgentInsight | null>(null)
  const [agentStatusFilter, setAgentStatusFilter] = useState<'all' | AgentStatus>('all')
  const [activityFilter, setActivityFilter] = useState<'all' | AgentId>('all')
  const [insightFilter, setInsightFilter] = useState<'all' | AgentId>('all')
  const [historySearch, setHistorySearch] = useState('')
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'all' | 'completed' | 'failed'>('all')
  const [historyAgentFilter, setHistoryAgentFilter] = useState<'all' | AgentId>('all')
  const [historyPage, setHistoryPage] = useState(1)
  const [historySort] = useState<{ key: 'started_at' | 'duration_ms' | 'status'; dir: 'asc' | 'desc' }>({
    key: 'started_at',
    dir: 'desc',
  })
  const [runningAll, setRunningAll] = useState(false)

  const runTokens = useRef<Record<AgentId, string>>({} as Record<AgentId, string>)
  const runningAllRef = useRef(false)
  const runAllToken = useRef<string | null>(null)

  useEffect(() => {
    if (schedules.length === 0) {
      setSchedules(
        AGENT_DEFINITIONS.map((agent) => ({
          schedule_id: `SCH-${agent.id}`,
          agent_id: agent.id,
          frequency: 'manual',
          enabled: false,
          next_execution: null,
        })),
      )
    }
  }, [schedules.length, setSchedules])

  const setAgentStatus = (id: AgentId, status: AgentStatus) => {
    setAgentStatuses((previous) => ({ ...previous, [id]: status }))
  }

  const appendEvent = (event: ActivityEvent) => {
    setActivityEvents((previous) => [event, ...previous].slice(0, 120))
  }

  const updateStage = (
    stageId: string,
    status: AgentStatus,
    recordsProcessed: number,
    durationMs: number | null = null,
  ) => {
    setWorkflow((previous) =>
      previous.map((stage) =>
        stage.stage_id === stageId
          ? { ...stage, status, records_processed: recordsProcessed, duration_ms: durationMs }
          : stage,
      ),
    )
  }

  const executeAgent = async (agentId: AgentId): Promise<boolean> => {
    const token = crypto.randomUUID()
    runTokens.current[agentId] = token
    const taskId = `TASK-${agentId.toUpperCase()}-${Date.now()}`
    const startedAt = new Date().toISOString()
    setAgentStatus(agentId, 'running')
    appendEvent({
      event_id: `EVT-${Date.now()}-${agentId}`,
      timestamp: SIMULATED_NOW_ISO,
      agent_id: agentId,
      action: `${agentName(agentId)} started analysis.`,
      status: 'running',
      task_id: taskId,
    })

    const result = runAgentSimulation(agentId, records, selectedConstituencyId)
    await sleep(result.durationMs)
    if (runTokens.current[agentId] !== token) return false

    const completedAt = new Date().toISOString()
    setAgentStatus(agentId, 'completed')
    const execution: AgentExecution = {
      execution_id: `EXEC-${Date.now()}-${agentId}`,
      agent_id: agentId,
      task_id: taskId,
      status: 'completed',
      records_processed: result.recordsProcessed,
      started_at: startedAt,
      completed_at: completedAt,
      duration_ms: result.durationMs,
      output_refs: result.insights.map((insight) => insight.insight_id),
    }
    setExecutions((previous) => [execution, ...previous])
    setInsights((previous) => [...result.insights, ...previous])
    appendEvent({
      event_id: `EVT-${Date.now()}-${agentId}-done`,
      timestamp: SIMULATED_NOW_ISO,
      agent_id: agentId,
      action: `${agentName(agentId)} completed analysis of ${result.recordsProcessed} records.`,
      status: 'completed',
      task_id: taskId,
    })
    return true
  }

  const pauseAgent = (agentId: AgentId) => {
    runTokens.current[agentId] = ''
    setAgentStatus(agentId, 'paused')
    appendEvent({
      event_id: `EVT-${Date.now()}-${agentId}-pause`,
      timestamp: SIMULATED_NOW_ISO,
      agent_id: agentId,
      action: `${agentName(agentId)} paused by the analyst.`,
      status: 'paused',
      task_id: `TASK-${agentId.toUpperCase()}`,
    })
  }

  const retryAgent = (agentId: AgentId) => {
    setAgentStatus(agentId, 'idle')
    void executeAgent(agentId)
  }

  const resetAgent = (agentId: AgentId) => {
    runTokens.current[agentId] = ''
    setAgentStatus(agentId, 'idle')
  }

  const runAll = async () => {
    if (runningAllRef.current) return
    runningAllRef.current = true
    setRunningAll(true)
    const token = crypto.randomUUID()
    runAllToken.current = token
    setOrchestratorStatus('running')
    setWorkflow(workflowInitial())
    setAgentStatuses(agentStatusesInitial())

    const newsCount = records.filter((record) => record.source_type === 'news').length
    const socialCount = records.filter((record) => record.source_type === 'social').length
    const complaintCount = records.filter((record) => record.source_type === 'complaint' || record.source_type === 'citizen').length

    updateStage('collection', 'running', records.length, null)
    await sleep(300)
    if (runAllToken.current !== token) return
    updateStage('collection', 'completed', records.length, 300)

    updateStage('news', 'queued', 0, null)
    updateStage('social', 'queued', 0, null)
    updateStage('complaint', 'queued', 0, null)
    setAgentStatus('news', 'queued')
    setAgentStatus('social', 'queued')
    setAgentStatus('complaint', 'queued')
    await sleep(150)
    if (runAllToken.current !== token) return
    updateStage('news', 'running', 0, null)
    updateStage('social', 'running', 0, null)
    updateStage('complaint', 'running', 0, null)
    setAgentStatus('news', 'running')
    setAgentStatus('social', 'running')
    setAgentStatus('complaint', 'running')

    const parallel = await Promise.all([executeAgent('news'), executeAgent('social'), executeAgent('complaint')])
    if (runAllToken.current !== token) return
    if (parallel.some((result) => !result)) {
      setOrchestratorStatus('paused')
      runningAllRef.current = false
      setRunningAll(false)
      return
    }
    updateStage('news', 'completed', newsCount, 600)
    updateStage('social', 'completed', socialCount, 600)
    updateStage('complaint', 'completed', complaintCount, 600)

    updateStage('issue', 'running', 0, null)
    setAgentStatus('issue', 'running')
    const issueOk = await executeAgent('issue')
    if (runAllToken.current !== token) return
    if (!issueOk) {
      setOrchestratorStatus('paused')
      runningAllRef.current = false
      setRunningAll(false)
      return
    }
    updateStage('issue', 'completed', records.length, 700)

    updateStage('geographic', 'running', 0, null)
    setAgentStatus('geographic', 'running')
    const geoOk = await executeAgent('geographic')
    if (runAllToken.current !== token) return
    if (!geoOk) {
      setOrchestratorStatus('paused')
      runningAllRef.current = false
      setRunningAll(false)
      return
    }
    updateStage('geographic', 'completed', records.length, 700)

    updateStage('synthesis', 'running', 0, null)
    setAgentStatus('synthesis', 'running')
    const synthesisOk = await executeAgent('synthesis')
    if (runAllToken.current !== token) return
    if (!synthesisOk) {
      setOrchestratorStatus('paused')
      runningAllRef.current = false
      setRunningAll(false)
      return
    }
    updateStage('synthesis', 'completed', records.length, 800)

    updateStage('report', 'running', 0, null)
    await sleep(250)
    if (runAllToken.current !== token) return
    updateStage('report', 'completed', insights.length + 1, 250)

    setOrchestratorStatus('completed')
    runningAllRef.current = false
    setRunningAll(false)
  }

  const resetSimulation = () => {
    runAllToken.current = null
    runningAllRef.current = false
    setRunningAll(false)
    setOrchestratorStatus('idle')
    setAgentStatuses(agentStatusesInitial())
    setWorkflow(workflowInitial())
  }

  const updateSchedule = (agentId: AgentId, patch: Partial<AgentSchedule>) => {
    setSchedules((previous) =>
      previous.map((schedule) => {
        if (schedule.agent_id !== agentId) return schedule
        const updated = { ...schedule, ...patch }
        if (patch.frequency !== undefined || patch.enabled !== undefined) {
          updated.next_execution = updated.enabled
            ? nextScheduleDate(updated.frequency, SIMULATED_NOW_ISO)
            : null
        }
        return updated
      }),
    )
  }

  const refresh = () => {
    setActivityEvents((previous) => previous)
  }

  const activeAgentCount = Object.values(agentStatuses).filter((status) => status === 'running').length
  const completedTaskCount = executions.filter((execution) => execution.status === 'completed').length
  const failedTaskCount = executions.filter((execution) => execution.status === 'failed').length
  const lastExecution = executions[0]
  const nextScheduled = schedules
    .filter((schedule) => schedule.enabled && schedule.next_execution)
    .sort((a, b) => (a.next_execution ?? '').localeCompare(b.next_execution ?? ''))[0]

  const visibleAgents = AGENT_DEFINITIONS.filter(
    (agent) => agentStatusFilter === 'all' || agentStatuses[agent.id] === agentStatusFilter,
  )

  const agentTaskCounts = AGENT_DEFINITIONS.map((agent) => ({
    name: agent.name.replace(' Agent', ''),
    completed: executions.filter((execution) => execution.agent_id === agent.id && execution.status === 'completed').length,
    failed: executions.filter((execution) => execution.agent_id === agent.id && execution.status === 'failed').length,
    records: executions
      .filter((execution) => execution.agent_id === agent.id)
      .reduce((sum, execution) => sum + execution.records_processed, 0),
  }))

  const executionTrend = useMemo(() => {
    const counts = new Map<string, number>()
    for (const execution of executions) {
      const key = execution.started_at.slice(0, 10)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, count]) => ({ date: key.slice(5), executions: count }))
  }, [executions])

  const filteredHistory = useMemo(() => {
    const filtered = executions.filter((execution) => {
      if (historyStatusFilter !== 'all' && execution.status !== historyStatusFilter) return false
      if (historyAgentFilter !== 'all' && execution.agent_id !== historyAgentFilter) return false
      const query = historySearch.trim().toLowerCase()
      if (query) {
        const haystack = `${agentName(execution.agent_id)} ${execution.task_id} ${execution.execution_id}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
    const sorted = filtered.sort((a, b) => {
      const left = a[historySort.key]
      const right = b[historySort.key]
      const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right))
      return historySort.dir === 'asc' ? result : -result
    })
    return sorted
  }, [executions, historySearch, historyStatusFilter, historyAgentFilter, historySort])

  const historyPageSize = 8
  const historyTotalPages = Math.max(1, Math.ceil(filteredHistory.length / historyPageSize))
  const pagedHistory = filteredHistory.slice((historyPage - 1) * historyPageSize, historyPage * historyPageSize)

  const filteredInsights = useMemo(() => {
    const filtered = insightFilter === 'all' ? insights : insights.filter((insight) => insight.agent_id === insightFilter)
    return filtered.slice().sort((a, b) => b.generated_at.localeCompare(a.generated_at))
  }, [insights, insightFilter])

  const filteredActivity = useMemo(() => {
    const filtered = activityFilter === 'all' ? activityEvents : activityEvents.filter((event) => event.agent_id === activityFilter)
    return filtered.slice(0, 40)
  }, [activityEvents, activityFilter])

  const selectedSchedule = schedules.find((schedule) => schedule.agent_id === selectedAgentId)

  const detailAgent = detailAgentId ? AGENT_DEFINITIONS.find((agent) => agent.id === detailAgentId) : null

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Agent Center"
        description="Monitor, orchestrate and manage specialized AI agents analyzing constituency intelligence."
        eyebrow={
          <>
            <Badge tone="outline">Intelligence</Badge>
            <Badge tone="accent">Core module · Stage 2</Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={refresh}>
              Refresh
            </Button>
            <Button variant="secondary" size="sm" icon={<Activity size={14} />} onClick={() => document.getElementById('execution-history')?.scrollIntoView({ behavior: 'smooth' })}>
              Execution history
            </Button>
            <Button variant="primary" size="sm" icon={<Play size={14} />} onClick={runAll} disabled={runningAll}>
              Run All Agents
            </Button>
          </>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <Bot size={11} className="text-accent" />
              Scope: {selectedConstituencyId ? 'Selected constituency' : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <CalendarClock size={11} className="text-ink-faint" />
              Period: {range.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <Database size={11} className="text-ink-faint" />
              {formatNumber(records.length)} records in scope
            </span>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total agents" value={formatNumber(AGENT_DEFINITIONS.length)} icon={<Bot size={16} />} tone="accent" tooltip="Six specialized simulated agents." footnote="Registered in the orchestration layer." />
        <KpiCard label="Active agents" value={formatNumber(activeAgentCount)} icon={<Cpu size={16} />} tone="info" tooltip="Agents currently in the running state." footnote="State changes only on user action." />
        <KpiCard label="Completed tasks" value={formatNumber(completedTaskCount)} icon={<CheckCircle2 size={16} />} tone="success" tooltip="Completed simulated executions in history." footnote="Stored in local frontend state." />
        <KpiCard label="Failed tasks" value={formatNumber(failedTaskCount)} icon={<AlertTriangle size={16} />} tone="danger" tooltip="Failed simulated executions in history." footnote="No synthetic failures are generated by default." />
      </div>

      <Card className="border-l-2 border-l-accent">
        <CardHeader
          title="Constituency Intelligence Orchestrator"
          subtitle="Central coordination engine for assigning, running and consolidating agent tasks."
          action={<Badge tone={orchestratorStatus === 'completed' ? 'success' : orchestratorStatus === 'running' ? 'accent' : 'neutral'}>{STATUS_LABEL[orchestratorStatus]}</Badge>}
        />
        <CardBody className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-3">
            <p className="text-sm leading-6 text-ink-muted">
              The orchestrator runs a deterministic, dependency-aware workflow using the selected constituency and date range. Agent runs are simulations and do not monitor live sources.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Last execution</p>
                <p className="mt-1 text-sm font-semibold text-ink">{lastExecution ? formatDateTime(lastExecution.completed_at) : 'No runs yet'}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Next scheduled simulation</p>
                <p className="mt-1 text-sm font-semibold text-ink">{nextScheduled?.next_execution ? formatDateTime(nextScheduled.next_execution) : 'Manual only'}</p>
              </div>
              <div className="rounded-md border border-line bg-[#FBFCFE] p-3">
                <p className="text-2xs text-ink-muted">Records in scope</p>
                <p className="mt-1 text-sm font-semibold text-ink">{formatNumber(records.length)}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-3 rounded-md border border-line bg-[#FBFCFE] p-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">Run Full Intelligence Analysis</p>
              <p className="text-2xs leading-5 text-ink-muted">
                Executes data collection, news, social, complaint, issue, geographic and synthesis stages in dependency order.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" icon={<Play size={14} />} onClick={runAll} disabled={runningAll}>
                {runningAll ? 'Running...' : 'Run Full Intelligence Analysis'}
              </Button>
              <Button variant="secondary" icon={<RotateCcw size={14} />} onClick={resetSimulation}>
                Reset Simulation
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={agentStatusFilter}
          onChange={(value) => setAgentStatusFilter(value as 'all' | AgentStatus)}
          options={[
            { value: 'all', label: 'All agent statuses' },
            ...Object.keys(STATUS_LABEL).map((status) => ({ value: status, label: STATUS_LABEL[status as AgentStatus] })),
          ]}
          size="sm"
          className="w-44"
        />
        <Button variant="ghost" size="sm" onClick={() => setAgentStatusFilter('all')}>
          Clear filter
        </Button>
      </div>

      <section aria-labelledby="agents-heading">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="agents-heading" className="text-base font-semibold text-ink">Specialized AI Agents</h2>
          <Badge tone="outline">{visibleAgents.length} of {AGENT_DEFINITIONS.length} shown</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleAgents.map((agent) => {
            const status = agentStatuses[agent.id]
            const agentExecutions = executions.filter((execution) => execution.agent_id === agent.id)
            const recordsProcessed = agentExecutions.reduce((sum, execution) => sum + execution.records_processed, 0)
            const successRate = agentExecutions.length
              ? Math.round((agentExecutions.filter((execution) => execution.status === 'completed').length / agentExecutions.length) * 100)
              : 0
            const lastRun = agentExecutions[0]
            return (
              <Card key={agent.id} className="flex flex-col">
                <CardHeader
                  title={agent.name}
                  subtitle={agent.description}
                  action={<Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>}
                />
                <CardBody className="flex flex-1 flex-col gap-3">
                  <ul className="space-y-1.5 text-xs text-ink-muted">
                    {agent.responsibilities.slice(0, 3).map((responsibility) => (
                      <li key={responsibility} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{responsibility}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-md border border-line bg-[#FBFCFE] p-2">
                      <p className="text-2xs text-ink-muted">Tasks completed</p>
                      <p className="font-semibold tabular-nums text-ink">{formatNumber(agentExecutions.filter((execution) => execution.status === 'completed').length)}</p>
                    </div>
                    <div className="rounded-md border border-line bg-[#FBFCFE] p-2">
                      <p className="text-2xs text-ink-muted">Records analyzed</p>
                      <p className="font-semibold tabular-nums text-ink">{formatNumber(recordsProcessed)}</p>
                    </div>
                    <div className="rounded-md border border-line bg-[#FBFCFE] p-2">
                      <p className="text-2xs text-ink-muted">Success rate</p>
                      <p className="font-semibold tabular-nums text-ink">{successRate}%</p>
                    </div>
                    <div className="rounded-md border border-line bg-[#FBFCFE] p-2">
                      <p className="text-2xs text-ink-muted">Last execution</p>
                      <p className="truncate font-semibold text-ink">{lastRun ? formatDateTime(lastRun.completed_at) : 'Not run'}</p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<Play size={13} />}
                      onClick={() => void executeAgent(agent.id)}
                      disabled={status === 'running' || status === 'queued'}
                    >
                      Run Agent
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Pause size={13} />}
                      onClick={() => pauseAgent(agent.id)}
                      disabled={status !== 'running' && status !== 'queued'}
                    >
                      Pause
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDetailAgentId(agent.id)}>
                      View Details
                    </Button>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="workflow-heading">
        <Card>
          <CardHeader title="Intelligence Execution Pipeline" subtitle="State-driven workflow with dependency order and execution status." />
          <CardBody>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {workflow.map((stage, index) => (
                <div key={stage.stage_id} className="flex min-w-[170px] items-center gap-3">
                  <div className={cn('flex-1 rounded-md border p-3', stage.status === 'running' ? 'border-accent bg-accent-soft/40' : 'border-line bg-white')}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">{stage.stage_name}</p>
                      <Badge tone={STATUS_TONE[stage.status]}>{STATUS_LABEL[stage.status]}</Badge>
                    </div>
                    <p className="mt-1 text-2xs text-ink-muted">
                      {stage.responsible_agent_id ? agentName(stage.responsible_agent_id) : 'Orchestrator'}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-2xs text-ink-faint">
                      <span>{formatNumber(stage.records_processed)} records</span>
                      <span>{stage.duration_ms ? `${stage.duration_ms} ms` : '—'}</span>
                    </div>
                  </div>
                  {index < workflow.length - 1 ? <Workflow size={16} className="shrink-0 text-ink-faint" /> : null}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Agent Activity Stream"
            subtitle="Live-style event feed from simulated agent runs."
            action={
              <Select
                value={activityFilter}
                onChange={(value) => setActivityFilter(value as 'all' | AgentId)}
                options={[{ value: 'all', label: 'All Agents' }, ...AGENT_DEFINITIONS.map((agent) => ({ value: agent.id, label: agent.name }))]}
                size="sm"
                className="w-44"
              />
            }
          />
          <CardBody className="max-h-[360px] space-y-2 overflow-y-auto">
            {filteredActivity.length === 0 ? (
              <EmptyState title="No activity yet" description="Run an agent or the full workflow to populate the activity stream." />
            ) : (
              filteredActivity.map((event) => (
                <div key={event.event_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-ink">{agentName(event.agent_id)}</p>
                      <p className="text-2xs text-ink-muted">{event.action}</p>
                    </div>
                    <Badge tone={STATUS_TONE[event.status === 'info' ? 'idle' : event.status]}>{event.status}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-2xs text-ink-faint">
                    <span>{formatDateTime(event.timestamp)}</span>
                    <span>{event.task_id}</span>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Generated Intelligence" subtitle="Evidence-backed outputs from simulated agents." action={
            <Select
              value={insightFilter}
              onChange={(value) => setInsightFilter(value as 'all' | AgentId)}
              options={[{ value: 'all', label: 'All agents' }, ...AGENT_DEFINITIONS.map((agent) => ({ value: agent.id, label: agent.name }))]}
              size="sm"
              className="w-44"
            />
          } />
          <CardBody className="max-h-[360px] space-y-2 overflow-y-auto">
            {filteredInsights.length === 0 ? (
              <EmptyState title="No generated intelligence" description="Run agents to generate deterministic insights linked to synthetic records." />
            ) : (
              filteredInsights.map((insight) => (
                <div key={insight.insight_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{insight.headline}</p>
                      <p className="mt-1 text-xs leading-5 text-ink-muted">{insight.description}</p>
                    </div>
                    <Badge tone="accent">{Math.round(insight.confidence_score * 100)}%</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-2xs text-ink-faint">
                    <span>{agentName(insight.agent_id)}</span>
                    <span>{insight.issue_category ?? 'Multiple categories'}</span>
                    <span>{formatDateTime(insight.generated_at)}</span>
                    <span>{insight.insight_id}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setSupportingInsight(insight)}>
                      View supporting records
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => window.location.assign('/issue-intelligence')}>
                      Open Issue Intelligence
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <Card id="execution-history">
        <CardHeader title="Agent Execution History" subtitle="Searchable, sortable and paginated simulation runs." />
        <CardBody className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                value={historySearch}
                onChange={(event) => setHistorySearch(event.target.value)}
                placeholder="Search agent, task or execution ID"
                className="h-9 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <Select
              value={historyStatusFilter}
              onChange={(value) => setHistoryStatusFilter(value as 'all' | 'completed' | 'failed')}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'completed', label: 'Completed' },
                { value: 'failed', label: 'Failed' },
              ]}
              size="sm"
            />
            <Select
              value={historyAgentFilter}
              onChange={(value) => setHistoryAgentFilter(value as 'all' | AgentId)}
              options={[{ value: 'all', label: 'All agents' }, ...AGENT_DEFINITIONS.map((agent) => ({ value: agent.id, label: agent.name }))]}
              size="sm"
            />
          </div>
          {pagedHistory.length === 0 ? (
            <EmptyState title="No execution history" description="Agent runs will appear here after execution." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.05em] text-ink-muted">
                    <th className="px-3 py-2">Execution ID</th>
                    <th className="px-3 py-2">Agent Name</th>
                    <th className="px-3 py-2">Task Type</th>
                    <th className="px-3 py-2">Constituency</th>
                    <th className="px-3 py-2">Records</th>
                    <th className="px-3 py-2">Started</th>
                    <th className="px-3 py-2">Completed</th>
                    <th className="px-3 py-2">Duration</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {pagedHistory.map((execution) => (
                    <tr key={execution.execution_id} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono text-2xs text-ink">{execution.execution_id}</td>
                      <td className="px-3 py-2 text-ink">{agentName(execution.agent_id)}</td>
                      <td className="px-3 py-2 text-ink-muted">{AGENT_DEFINITIONS.find((agent) => agent.id === execution.agent_id)?.taskType}</td>
                      <td className="px-3 py-2 text-ink-muted">{selectedConstituencyId || 'All'}</td>
                      <td className="px-3 py-2 tabular-nums text-ink">{formatNumber(execution.records_processed)}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(execution.started_at)}</td>
                      <td className="px-3 py-2 text-ink-muted">{formatDateTime(execution.completed_at)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-muted">{execution.duration_ms} ms</td>
                      <td className="px-3 py-2"><Badge tone={execution.status === 'completed' ? 'success' : 'danger'}>{execution.status}</Badge></td>
                      <td className="px-3 py-2">
                        <Button size="sm" variant="ghost" onClick={() => setSelectedExecution(execution)}>Details</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
            <span>Page {historyPage} of {historyTotalPages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => setHistoryPage((page) => Math.max(1, page - 1))} disabled={historyPage === 1}>Previous</Button>
              <Button size="sm" variant="secondary" onClick={() => setHistoryPage((page) => Math.min(historyTotalPages, page + 1))} disabled={historyPage === historyTotalPages}>Next</Button>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Agent Performance Analytics" subtitle="Metrics calculated from execution history." />
          <CardBody className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">Tasks by Agent</p>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentTaskCounts} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={40} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="completed" stackId="a" fill="#17A398" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="failed" stackId="a" fill="#B23C39" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">Records Processed by Agent</p>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentTaskCounts} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={40} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="records" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Execution Trends and Success Rate" subtitle="Execution counts over time and overall success." />
          <CardBody className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">Agent Execution Trends</p>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={executionTrend} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="executions" stroke="#17A398" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">Agent Success Rate</p>
              <div className="h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Successful', value: executions.filter((execution) => execution.status === 'completed').length },
                      { name: 'Failed', value: executions.filter((execution) => execution.status === 'failed').length },
                    ]}
                    margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EAF2" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      <Cell fill="#17A398" />
                      <Cell fill="#B23C39" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Agent Scheduling" subtitle="Configuration interface for simulated execution cadence. No recurring background jobs run in the browser." />
        <CardBody className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-3">
            <Select
              value={selectedAgentId}
              onChange={(value) => setSelectedAgentId(value as AgentId)}
              options={AGENT_DEFINITIONS.map((agent) => ({ value: agent.id, label: agent.name }))}
              label="Selected agent"
            />
            <Select
              value={selectedSchedule?.frequency ?? 'manual'}
              onChange={(value) => updateSchedule(selectedAgentId, { frequency: value as AgentSchedule['frequency'] })}
              options={[
                { value: 'manual', label: 'Manual execution' },
                { value: '15m', label: 'Every 15 minutes' },
                { value: '1h', label: 'Every hour' },
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
              ]}
              label="Frequency"
            />
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={selectedSchedule?.enabled ?? false}
                onChange={(event) => updateSchedule(selectedAgentId, { enabled: event.target.checked })}
                className="h-4 w-4 rounded border-line"
              />
              Enable schedule
            </label>
          </div>
          <div className="rounded-md border border-line bg-[#FBFCFE] p-4">
            <p className="text-xs font-semibold text-ink">Schedule status</p>
            <div className="mt-3 space-y-2 text-xs text-ink-muted">
              <div className="flex items-center justify-between gap-3">
                <span>Agent</span>
                <span className="font-medium text-ink">{agentName(selectedAgentId)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Frequency</span>
                <span className="font-medium text-ink">{selectedSchedule?.frequency ?? 'manual'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Enabled</span>
                <span className="font-medium text-ink">{selectedSchedule?.enabled ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Next planned execution</span>
                <span className="font-medium text-ink">{selectedSchedule?.next_execution ? formatDateTime(selectedSchedule.next_execution) : 'Not scheduled'}</span>
              </div>
            </div>
          </div>
          <div className="rounded-md border border-dashed border-line bg-[#FBFCFE] p-4 text-xs leading-5 text-ink-muted">
            Scheduling is a configuration and demonstration interface. Recurring execution would be handled by a backend scheduler such as Apache Airflow in a later stage.
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Agent Health" subtitle="Errors, warnings and recovery actions." />
        <CardBody className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Failed executions</p>
            {executions.filter((execution) => execution.status === 'failed').length === 0 ? (
              <EmptyState title="No failed executions" description="No simulated failures have been recorded in the current history." />
            ) : (
              executions
                .filter((execution) => execution.status === 'failed')
                .map((execution) => (
                  <div key={execution.execution_id} className="rounded-md border border-line bg-[#FBFCFE] p-3">
                    <p className="text-xs font-semibold text-ink">{agentName(execution.agent_id)}</p>
                    <p className="text-2xs text-ink-muted">{execution.error_message ?? 'Unknown simulated error'}</p>
                    <Button size="sm" variant="secondary" className="mt-2" onClick={() => retryAgent(execution.agent_id)}>
                      Retry
                    </Button>
                  </div>
                ))
            )}
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Warnings and validation</p>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
              {records.length === 0 ? (
                <p>Selected scope has no records. Several agents will report a simulated data quality warning.</p>
              ) : (
                <p>All synthetic records in the selected scope passed the simulated validation checks.</p>
              )}
            </div>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
              <p className="font-semibold text-ink">Last successful execution</p>
              <p className="mt-1">{executions.find((execution) => execution.status === 'completed') ? formatDateTime(executions.find((execution) => execution.status === 'completed')!.completed_at) : 'No successful execution yet'}</p>
            </div>
            <div className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs text-ink-muted">
              <p className="font-semibold text-ink">Agent detail</p>
              <p className="mt-1">Use View Details on an agent card for configuration, history and recent outputs.</p>
            </div>
          </div>
        </CardBody>
      </Card>

      {detailAgent && (
        <Modal
          open={Boolean(detailAgent)}
          onClose={() => setDetailAgentId(null)}
          title={detailAgent.name}
          description={detailAgent.description}
          width="max-w-3xl"
          footer={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary" icon={<Play size={13} />} onClick={() => void executeAgent(detailAgent.id)}>
                Run
              </Button>
              <Button size="sm" variant="secondary" icon={<Pause size={13} />} onClick={() => pauseAgent(detailAgent.id)}>
                Pause
              </Button>
              <Button size="sm" variant="ghost" onClick={() => resetAgent(detailAgent.id)}>
                Reset
              </Button>
              <Button size="sm" onClick={() => setDetailAgentId(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Status</p>
                <p className="mt-1 text-sm font-semibold text-ink">{STATUS_LABEL[agentStatuses[detailAgent.id]]}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Tasks completed</p>
                <p className="mt-1 text-sm font-semibold text-ink">{formatNumber(executions.filter((execution) => execution.agent_id === detailAgent.id && execution.status === 'completed').length)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Success rate</p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {(() => {
                    const items = executions.filter((execution) => execution.agent_id === detailAgent.id)
                    return items.length ? `${Math.round((items.filter((execution) => execution.status === 'completed').length / items.length) * 100)}%` : '0%'
                  })()}
                </p>
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">Responsibilities</h3>
              <ul className="space-y-1.5 text-xs text-ink">
                {detailAgent.responsibilities.map((responsibility) => (
                  <li key={responsibility} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
                    <span>{responsibility}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line p-3">
                <h3 className="text-xs font-semibold text-ink">Supported data sources</h3>
                <ul className="mt-2 space-y-1 text-xs text-ink-muted">
                  {detailAgent.supportedSources.map((source) => (
                    <li key={source}>{source}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-line p-3">
                <h3 className="text-xs font-semibold text-ink">Configuration</h3>
                <div className="mt-2 space-y-1 text-xs text-ink-muted">
                  <p>Constituency: {selectedConstituencyId || 'All Constituencies'}</p>
                  <p>Period: {range.label}</p>
                  <p>Records in scope: {formatNumber(records.length)}</p>
                  <p>Task type: {detailAgent.taskType}</p>
                </div>
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">Recent outputs</h3>
              {insights.filter((insight) => insight.agent_id === detailAgent.id).slice(0, 5).length === 0 ? (
                <p className="text-xs text-ink-muted">No outputs generated yet.</p>
              ) : (
                <ul className="space-y-2">
                  {insights.filter((insight) => insight.agent_id === detailAgent.id).slice(0, 5).map((insight) => (
                    <li key={insight.insight_id} className="rounded-md border border-line bg-[#FBFCFE] p-2 text-xs">
                      <p className="font-semibold text-ink">{insight.headline}</p>
                      <p className="mt-1 text-ink-muted">{insight.description}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">Execution history</h3>
              {executions.filter((execution) => execution.agent_id === detailAgent.id).length === 0 ? (
                <p className="text-xs text-ink-muted">No executions recorded.</p>
              ) : (
                <ul className="space-y-2">
                  {executions.filter((execution) => execution.agent_id === detailAgent.id).slice(0, 5).map((execution) => (
                    <li key={execution.execution_id} className="flex items-center justify-between gap-3 rounded-md border border-line bg-[#FBFCFE] p-2 text-xs">
                      <span className="font-mono text-2xs text-ink">{execution.execution_id}</span>
                      <span className="text-ink-muted">{formatDateTime(execution.completed_at)}</span>
                      <Badge tone={execution.status === 'completed' ? 'success' : 'danger'}>{execution.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Modal>
      )}

      {selectedExecution && (
        <Modal
          open={Boolean(selectedExecution)}
          onClose={() => setSelectedExecution(null)}
          title="Execution details"
          description={selectedExecution.execution_id}
          width="max-w-2xl"
          footer={<Button size="sm" onClick={() => setSelectedExecution(null)}>Close</Button>}
        >
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Agent</p>
                <p className="mt-1 font-semibold text-ink">{agentName(selectedExecution.agent_id)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Status</p>
                <p className="mt-1 font-semibold text-ink">{selectedExecution.status}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Records processed</p>
                <p className="mt-1 font-semibold text-ink">{formatNumber(selectedExecution.records_processed)}</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="text-2xs text-ink-muted">Duration</p>
                <p className="mt-1 font-semibold text-ink">{selectedExecution.duration_ms} ms</p>
              </div>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-2xs text-ink-muted">Started</p>
              <p className="mt-1 text-ink">{formatDateTime(selectedExecution.started_at)}</p>
              <p className="mt-2 text-2xs text-ink-muted">Completed</p>
              <p className="mt-1 text-ink">{formatDateTime(selectedExecution.completed_at)}</p>
            </div>
            <div className="rounded-md border border-line p-3">
              <p className="text-2xs text-ink-muted">Output references</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedExecution.output_refs.length === 0 ? (
                  <span className="text-ink-muted">No outputs</span>
                ) : (
                  selectedExecution.output_refs.map((ref) => (
                    <span key={ref} className="rounded border border-line bg-[#F8FAFC] px-2 py-1 font-mono text-2xs text-ink">{ref}</span>
                  ))
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {supportingInsight && (
        <Modal
          open={Boolean(supportingInsight)}
          onClose={() => setSupportingInsight(null)}
          title="Supporting records"
          description={supportingInsight.headline}
          width="max-w-3xl"
          footer={<Button size="sm" onClick={() => setSupportingInsight(null)}>Close</Button>}
        >
          <div className="space-y-3">
            <p className="text-xs text-ink-muted">{supportingInsight.description}</p>
            {supportingInsight.supporting_record_ids.length === 0 ? (
              <EmptyState title="No supporting records" description="This simulated insight has no linked records." />
            ) : (
              <ul className="space-y-2">
                {supportingInsight.supporting_record_ids.map((recordId) => {
                  const record = activityRecords.find((item) => item.record_id === recordId)
                  return (
                    <li key={recordId} className="rounded-md border border-line bg-[#FBFCFE] p-3 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-2xs text-ink">{recordId}</span>
                        <Badge tone="outline">{record?.source_type ?? 'record'}</Badge>
                      </div>
                      <p className="mt-1 font-semibold text-ink">{record?.title ?? 'Synthetic record'}</p>
                      <p className="mt-1 text-ink-muted">{record?.description ?? 'No description available.'}</p>
                      <p className="mt-1 text-2xs text-ink-faint">{record ? formatDateTime(record.timestamp) : ''}</p>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}