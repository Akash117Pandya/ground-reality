import { useState } from 'react'
import {
  ArrowUpRight,
  CalendarRange,
  Check,
  CircleDot,
  Database,
  FileCode2,
  Layers,
} from 'lucide-react'
import { DATE_RANGE_OPTIONS, NAV_GROUPS, NAV_ITEMS } from '@/constants/navigation'
import { useApp } from '@/context/AppContext'
import { fetchDatasetSummary } from '@/services'
import { useAsyncData } from '@/hooks/useAsyncData'
import { formatNumber } from '@/utils/format'
import { Badge } from './Badge'
import { Button } from './Button'
import { Card, CardBody, CardHeader } from './Card'
import { Modal } from './Modal'
import { PageHeader } from './PageHeader'
import { SimulatedBadge } from './StatusBadges'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { Skeleton } from './LoadingState'

export interface DataModelDoc {
  name: string
  fields: string[]
}

/**
 * Shared foundation page for every module route.
 *
 * It shows the real module definition, the planned capabilities and the state
 * of the shared synthetic dataset. It does not invent charts or metrics.
 */
export function ModuleScaffold({
  navKey,
  plannedFeatures,
  dataModels,
  endpoints,
  note,
}: {
  navKey: string
  plannedFeatures: string[]
  dataModels: DataModelDoc[]
  endpoints: string[]
  note?: string
}) {
  const [contractOpen, setContractOpen] = useState(false)
  const { selectedConstituency, selectedDateRange } = useApp()
  const item = NAV_ITEMS.find((entry) => entry.key === navKey)
  const { data: summary, loading, error, reload } = useAsyncData(fetchDatasetSummary, [])

  if (!item) {
    return (
      <EmptyState
        title="Module not found"
        description="This route has no module definition in the navigation registry."
      />
    )
  }

  const groupLabel = NAV_GROUPS.find((group) => group.key === item.group)?.label ?? 'Overview'

  const readiness = summary
    ? [
        { label: 'Constituencies', value: summary.constituencies },
        { label: 'Issues', value: summary.issues },
        { label: 'Citizen reports', value: summary.reports },
        { label: 'News records', value: summary.news },
        { label: 'AI insights', value: summary.insights },
        { label: 'Issue categories', value: summary.categories },
      ]
    : []

  return (
    <div className="space-y-5">
      <PageHeader
        title={item.label}
        description={item.description}
        eyebrow={
          <>
            <Badge tone="outline">{groupLabel}</Badge>
            <Badge tone={item.inScope ? 'accent' : 'neutral'}>
              {item.inScope ? 'Core module · Stage 2' : 'Planned module'}
            </Badge>
            <SimulatedBadge />
          </>
        }
        actions={
          <Button
            variant="secondary"
            icon={<FileCode2 size={15} />}
            onClick={() => setContractOpen(true)}
          >
            Data contract
          </Button>
        }
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <CircleDot size={11} className="text-accent" />
              Context: {selectedConstituency ? selectedConstituency.constituency_name : 'All Constituencies'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <Layers size={11} className="text-ink-faint" />
              Route: {item.path}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-2xs text-ink-muted">
              <CalendarRange size={11} className="text-ink-faint" />
              Period: {DATE_RANGE_OPTIONS.find((option) => option.value === selectedDateRange)?.label}
            </span>
          </>
        }
      />

      <Card className="border-l-2 border-l-accent bg-[#FAFDFD]">
        <CardBody className="flex flex-wrap items-start gap-3 py-3.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-dark">
            <Check size={14} strokeWidth={2.4} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">
              This module is a foundation placeholder.
            </p>
            <p className="mt-0.5 text-xs leading-5 text-ink-muted">
              The route, layout, filters and shared components are in place. Detailed analytics for{' '}
              {item.label} will be implemented in the next development stages.
              {note ? ` ${note}` : ''}
            </p>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Planned capabilities"
            subtitle="Scope defined for the next development stage"
            action={<Badge tone="info">{plannedFeatures.length} items</Badge>}
          />
          <CardBody>
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {plannedFeatures.map((feature, index) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 rounded-md border border-line bg-[#FBFCFE] px-3 py-2.5"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-white text-[10px] font-semibold text-ink-muted">
                    {index + 1}
                  </span>
                  <span className="text-xs leading-5 text-ink">{feature}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Module status" subtitle="Current build stage" />
            <CardBody className="space-y-2.5 pt-3">
              {[
                { label: 'Route registered', value: 'Yes' },
                { label: 'Layout & navigation', value: 'Ready' },
                { label: 'Detailed views', value: 'Next stage' },
                {
                  label: 'Data connection',
                  value: summary ? 'Synthetic dataset' : 'Pending',
                },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-ink-muted">{row.label}</span>
                  <span className="font-medium text-ink">{row.value}</span>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Shared dataset"
              subtitle="Counts from the central synthetic store"
              action={<Database size={15} className="text-ink-faint" />}
            />
            <CardBody className="pt-3">
              {error ? (
                <ErrorState message={error} onRetry={reload} />
              ) : loading || !summary ? (
                <div className="space-y-2.5">
                  {[0, 1, 2, 3].map((row) => (
                    <div key={row} className="flex items-center justify-between gap-3">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-3 w-8" />
                    </div>
                  ))}
                </div>
              ) : (
                <dl className="space-y-2.5">
                  {readiness.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <dt className="text-ink-muted">{row.label}</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {formatNumber(row.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader
          title="API readiness"
          subtitle="Planned endpoints for the future FastAPI service"
          action={
            <Button
              size="sm"
              variant="ghost"
              iconRight={<ArrowUpRight size={13} />}
              onClick={() => setContractOpen(true)}
            >
              View model
            </Button>
          }
        />
        <CardBody>
          <ul className="flex flex-wrap gap-2">
            {endpoints.map((endpoint) => (
              <li
                key={endpoint}
                className="rounded-md border border-line bg-[#F8FAFC] px-2 py-1 font-mono text-2xs text-ink-muted"
              >
                {endpoint}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-2xs text-ink-faint">
            Service functions in <span className="font-mono">src/services</span> already return the
            final response envelope. A backend can replace the simulated transport without page
            changes.
          </p>
        </CardBody>
      </Card>

      <Modal
        open={contractOpen}
        onClose={() => setContractOpen(false)}
        title={`${item.label} data contract`}
        description="Frontend models prepared for future API integration"
        width="max-w-2xl"
        footer={
          <Button size="sm" onClick={() => setContractOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
              Endpoints
            </h3>
            <ul className="space-y-1.5">
              {endpoints.map((endpoint) => (
                <li
                  key={endpoint}
                  className="rounded border border-line bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-2xs text-ink-muted"
                >
                  {endpoint}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {dataModels.map((model) => (
              <div key={model.name} className="rounded-md border border-line">
                <p className="border-b border-line bg-[#F8FAFC] px-3 py-2 font-mono text-2xs font-semibold text-ink">
                  {model.name}
                </p>
                <ul className="divide-y divide-line">
                  {model.fields.map((field) => (
                    <li key={field} className="px-3 py-1.5 font-mono text-2xs text-ink-muted">
                      {field}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="rounded-md border border-[#FDE68A] bg-[#FDF8EE] px-3 py-2 text-2xs leading-4 text-[#8A6420]">
            All sample records are synthetic. No live citizen, news or government feed is connected
            at this stage.
          </p>
        </div>
      </Modal>
    </div>
  )
}
