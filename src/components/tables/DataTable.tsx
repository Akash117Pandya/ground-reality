import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { EmptyState } from '@/components/common/EmptyState'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  align?: 'left' | 'right' | 'center'
  className?: string
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyTitle = 'No records',
  emptyMessage = 'Adjust the filters to see results.',
  className,
}: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyTitle?: string
  emptyMessage?: string
  className?: string
}) {
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyMessage} className={className} />
  }

  return (
    <div className={cn('w-full overflow-hidden rounded-lg border border-line', className)}>
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="bg-[#F8FAFC]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'border-b border-line px-3.5 py-2.5 text-2xs font-semibold uppercase tracking-[0.04em] text-ink-muted',
                    column.align === 'right' && 'text-right',
                    column.align === 'center' && 'text-center',
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="transition-colors last:[&>td]:border-b-0 hover:bg-[#F9FBFD]"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'border-b border-line px-3.5 py-3 text-sm text-ink align-middle',
                      column.align === 'right' && 'text-right',
                      column.align === 'center' && 'text-center',
                      column.className,
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
