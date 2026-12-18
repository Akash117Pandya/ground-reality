import { DATE_RANGE_OPTIONS, type DateRangeValue } from '@/constants/navigation'
import { Select } from '@/components/common/Select'
import { SIMULATED_TODAY } from '@/data/activity'

/** Dashboard date control: presets plus an inline custom date range. */
export function DashboardDateControl({
  value,
  onChange,
  custom,
  onCustomChange,
}: {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
  custom: { start: string; end: string }
  onCustomChange: (value: { start: string; end: string }) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Select
        size="sm"
        value={value}
        options={DATE_RANGE_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        onChange={(next) => onChange(next as DateRangeValue)}
        className="w-[142px]"
      />
      {value === 'custom' ? (
        <div className="flex items-center gap-1 text-2xs text-ink-muted">
          <label className="sr-only" htmlFor="dashboard-range-start">
            Start date
          </label>
          <input
            id="dashboard-range-start"
            type="date"
            value={custom.start}
            max={custom.end || SIMULATED_TODAY}
            onChange={(event) => onCustomChange({ ...custom, start: event.target.value })}
            className="h-8 rounded-md border border-line bg-white px-2 text-2xs text-ink focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
          <span aria-hidden>–</span>
          <label className="sr-only" htmlFor="dashboard-range-end">
            End date
          </label>
          <input
            id="dashboard-range-end"
            type="date"
            value={custom.end}
            min={custom.start}
            max={SIMULATED_TODAY}
            onChange={(event) => onCustomChange({ ...custom, end: event.target.value })}
            className="h-8 rounded-md border border-line bg-white px-2 text-2xs text-ink focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
        </div>
      ) : null}
    </div>
  )
}
