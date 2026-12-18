import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { cn } from '@/utils/cn'
import { formatNumber } from '@/utils/format'
import type { DateGranularity, TrendPoint } from '@/utils/dashboardMetrics'

const series = [
  { key: 'complaint', label: 'Complaint portal', color: '#3976C6' },
  { key: 'social', label: 'Social discussions', color: '#0F766E' },
  { key: 'news', label: 'News mentions', color: '#D97706' },
  { key: 'citizen', label: 'Citizen feedback', color: '#15803D' },
] as const

const granularities: { value: DateGranularity; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

function TrendTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
  return (
    <div className="min-w-[170px] rounded-md border border-line bg-white px-3 py-2 shadow-raised">
      <p className="text-xs font-semibold text-ink">{label}</p>
      <p className="mt-0.5 text-[10px] uppercase tracking-wide text-ink-faint">
        {formatNumber(total)} records
      </p>
      <ul className="mt-1.5 space-y-1">
        {payload.map((item) => (
          <li key={String(item.dataKey)} className="flex items-center gap-2 text-2xs">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: item.color }}
              aria-hidden
            />
            <span className="flex-1 text-ink-muted">{item.name}</span>
            <span className="font-semibold tabular-nums text-ink">
              {formatNumber(Number(item.value) || 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ActivityTrendChart({
  data,
  granularity,
  onGranularityChange,
  loading = false,
}: {
  data: TrendPoint[]
  granularity: DateGranularity
  onGranularityChange: (value: DateGranularity) => void
  loading?: boolean
}) {
  return (
    <ChartContainer
      title="Public Reporting Activity"
      subtitle="Raw mentions by source across the selected period"
      height={302}
      loading={loading}
      empty={data.length === 0}
      action={
        <div className="flex rounded-md border border-line bg-[#F8FAFC] p-0.5" role="group" aria-label="Trend granularity">
          {granularities.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onGranularityChange(item.value)}
              aria-pressed={granularity === item.value}
              className={cn(
                'rounded px-2 py-1 text-2xs font-medium transition-colors',
                granularity === item.value
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      }
      footnote="Source: synthetic activity records. Series are raw mentions, not de-duplicated issue clusters."
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 10, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#EEF1F6" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#E2E8F0' }}
            minTickGap={18}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip content={<TrendTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={46}
            iconType="plainline"
            wrapperStyle={{
              fontSize: 11,
              color: '#64748B',
              width: '100%',
              maxWidth: '100%',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              columnGap: 10,
              rowGap: 4,
            }}
          />
          {series.map((item) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
