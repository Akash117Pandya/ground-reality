import { DATE_RANGE_OPTIONS, type DateRangeValue } from '@/constants/navigation'
import { Select } from '@/components/common/Select'

export function DateRangeSelector({
  value,
  onChange,
  label,
  className,
  width = 'w-[160px]',
}: {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
  label?: string
  className?: string
  width?: string
}) {
  return (
    <div className={className}>
      <Select
        size="sm"
        label={label}
        value={value}
        options={DATE_RANGE_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        onChange={(next) => onChange(next as DateRangeValue)}
        className={width}
      />
    </div>
  )
}
