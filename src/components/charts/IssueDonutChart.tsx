import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, type TooltipProps } from 'recharts'
import { categoryColors } from '@/constants/design'
import type { IssueCategory } from '@/types'
import type { CategorySlice } from '@/utils/dashboardMetrics'
import { formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'

function DonutTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const slice = payload[0].payload as CategorySlice
  return (
    <div className="rounded-md border border-line bg-white px-3 py-2 shadow-raised">
      <p className="text-xs font-semibold text-ink">{slice.category}</p>
      <p className="mt-0.5 text-2xs text-ink-muted">
        {formatNumber(slice.count)} reports · {slice.percentage.toFixed(1)}%
      </p>
    </div>
  )
}

/** Donut with a clickable legend. A slice selection is reported to the page. */
export function IssueDonutChart({
  data,
  total,
  selected,
  onSelect,
}: {
  data: CategorySlice[]
  total: number
  selected: IssueCategory | null
  onSelect: (category: IssueCategory | null) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto h-[220px] w-full max-w-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="category"
              innerRadius="64%"
              outerRadius="90%"
              paddingAngle={1}
              stroke="#FFFFFF"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((slice) => (
                <Cell
                  key={slice.category}
                  fill={categoryColors[slice.category] ?? '#64748B'}
                  opacity={selected && selected !== slice.category ? 0.3 : 1}
                  className="cursor-pointer outline-none"
                  onClick={() =>
                    onSelect(selected === slice.category ? null : slice.category)
                  }
                />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[22px] font-semibold leading-6 text-ink">
            {formatNumber(total)}
          </span>
          <span className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">
            raw reports
          </span>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
        {data.map((slice) => {
          const isSelected = selected === slice.category
          return (
            <li key={slice.category}>
              <button
                type="button"
                onClick={() => onSelect(isSelected ? null : slice.category)}
                aria-pressed={isSelected}
                className={cn(
                  'flex w-full items-center gap-1.5 rounded px-1 py-1 text-left transition-colors',
                  isSelected ? 'bg-[#F2F7F7]' : 'hover:bg-[#F8FAFC]',
                )}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: categoryColors[slice.category] ?? '#64748B' }}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate text-2xs text-ink" title={slice.category}>
                  {slice.category}
                </span>
                <span className="shrink-0 text-[10px] font-semibold tabular-nums text-ink-muted">
                  {slice.percentage.toFixed(0)}%
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
