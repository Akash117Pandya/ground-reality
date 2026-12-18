import { AlertCircle, RotateCw } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from './Button'

export function ErrorState({
  message = 'Something went wrong while loading this view.',
  onRetry,
  className,
}: {
  message?: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 rounded-lg border border-[#FECACA] bg-[#FDF6F5] p-5 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-danger">
          <AlertCircle size={16} strokeWidth={1.9} />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">Unable to load data</p>
          <p className="mt-0.5 text-xs leading-5 text-ink-muted">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <Button size="sm" icon={<RotateCw size={13} />} onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
