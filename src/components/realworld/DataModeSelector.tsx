import { Database, FlaskConical, Layers } from 'lucide-react'
import { DATA_MODE_LABELS, useApp, type DataMode } from '@/context/AppContext'
import { Select } from '@/components/common/Select'
import { Badge } from '@/components/common/Badge'
import { cn } from '@/utils/cn'

const OPTIONS: { value: DataMode; label: string; description: string }[] = [
  {
    value: 'synthetic',
    label: 'Synthetic Demonstration',
    description: 'The original simulated constituency dataset.',
  },
  {
    value: 'real',
    label: 'Real-World Research',
    description: 'Sourced Indian civic issues with article links.',
  },
  {
    value: 'combined',
    label: 'Combined View',
    description: 'Both datasets, labels kept separate.',
  },
]

/** Explicit data environment switch. Never blends datasets without a label. */
export function DataModeSelector({ className }: { className?: string }) {
  const { dataMode, setDataMode } = useApp()
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <Select
        value={dataMode}
        onChange={(value) => setDataMode(value as DataMode)}
        options={OPTIONS}
        size="sm"
        label={undefined}
        className="w-[214px]"
      />
    </div>
  )
}

/** Compact icon form for narrow headers. */
export function DataModeChip({ className }: { className?: string }) {
  const { dataMode } = useApp()
  const Icon = dataMode === 'synthetic' ? FlaskConical : dataMode === 'real' ? Database : Layers
  const tone = dataMode === 'real' ? 'info' : dataMode === 'combined' ? 'warning' : 'outline'
  return (
    <Badge tone={tone} className={className}>
      <Icon size={11} aria-hidden />
      {DATA_MODE_LABELS[dataMode]}
    </Badge>
  )
}
