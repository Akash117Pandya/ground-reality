import { MapPin, Sparkles, Target, TrendingUp } from 'lucide-react'
import { Card, CardBody } from '@/components/common/Card'
import { SectionHeading } from '@/components/common/PageHeader'
import { Badge } from '@/components/common/Badge'
import { SimulatedBadge } from '@/components/common/StatusBadges'
import { formatDateTime } from '@/utils/format'
import type { DashboardInsight } from '@/utils/dashboardMetrics'

const icons = {
  leading: Target,
  emerging: TrendingUp,
  geographic: MapPin,
}

export function AIInsightCards({ insights }: { insights: DashboardInsight[] }) {
  return (
    <section aria-labelledby="ai-briefing-heading">
      <SectionHeading
        title="AI Intelligence Briefing"
        description="Automated analysis of public concerns and emerging patterns."
        action={<SimulatedBadge>Simulated model output</SimulatedBadge>}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {insights.map((insight) => {
          const Icon = icons[insight.id]
          return (
            <Card key={insight.id} className="flex flex-col">
              <CardBody className="flex flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft text-accent-dark">
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                        {insight.label}
                      </p>
                      <p className="text-sm font-semibold leading-5 text-ink">{insight.title}</p>
                    </div>
                  </div>
                  <Badge tone="accent">{insight.emphasis}</Badge>
                </div>

                <p className="text-xs leading-5 text-ink-muted">{insight.explanation}</p>

                <dl className="space-y-1.5 rounded-md border border-line bg-[#FBFCFE] p-2.5">
                  {insight.meta.map((row) => (
                    <div key={row.label} className="flex items-start justify-between gap-3 text-2xs">
                      <dt className="shrink-0 text-ink-faint">{row.label}</dt>
                      <dd className="min-w-0 text-right font-medium text-ink">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-auto space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[10px] text-ink-faint">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles size={10} /> Confidence
                    </span>
                    <span className="font-semibold text-ink-muted">
                      {(insight.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#EDF1F6]">
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${insight.confidence * 100}%` }}
                      aria-hidden
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] text-ink-faint">
                    <span>Generated {formatDateTime(insight.generatedAt)}</span>
                    <span className="font-mono" title="Supporting synthetic records">
                      {insight.supportingRecordIds.length > 0
                        ? insight.supportingRecordIds.join(' · ')
                        : 'No references'}
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>
          )
        })}
      </div>
      <p className="mt-2 text-2xs text-ink-faint">
        This briefing is a deterministic calculation over the synthetic dataset. No live AI agent
        or language model is connected.
      </p>
    </section>
  )
}
