import type { ReactNode } from 'react'
import { Bell, CheckCheck, CircleCheck, Droplets, Newspaper, Sparkles, TrendingUp } from 'lucide-react'
import { useApp, type NotificationKind } from '@/context/AppContext'
import { formatRelativeTime } from '@/utils/format'
import { cn } from '@/utils/cn'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/common/Badge'

const kindIcon: Record<NotificationKind, ReactNode> = {
  issue: <Droplets size={13} />,
  alert: <TrendingUp size={13} />,
  news: <Newspaper size={13} />,
  ai: <Sparkles size={13} />,
  system: <CircleCheck size={13} />,
}

const kindTone: Record<NotificationKind, string> = {
  issue: 'bg-info-soft text-[#2F64A8]',
  alert: 'bg-[#FEE2E2] text-[#B23C39]',
  news: 'bg-[#F1F5F9] text-ink-muted',
  ai: 'bg-accent-soft text-accent-dark',
  system: 'bg-[#DCFCE7] text-[#1B7D5C]',
}

export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useApp()

  return (
    <div className="w-[360px] max-w-[calc(100vw-24px)] animate-pop-in overflow-hidden rounded-lg border border-line bg-white shadow-drawer">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell size={15} className="text-ink-muted" />
          <h2 className="text-sm font-semibold text-ink">Notifications</h2>
          {unreadCount > 0 ? <Badge tone="accent">{unreadCount} new</Badge> : null}
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-2xs font-medium text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink disabled:opacity-40"
        >
          <CheckCheck size={13} /> Mark all read
        </button>
      </div>

      <div className="max-h-[380px] overflow-y-auto scrollbar-thin">
        {notifications.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No notifications"
              description="You have cleared all notifications. New simulated alerts will appear here."
            />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {notifications.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className={cn(
                    'flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC]',
                    !item.read && 'bg-[#F4FAFA]',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                      kindTone[item.kind],
                    )}
                  >
                    {kindIcon[item.kind]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-ink">{item.title}</span>
                      <span className="shrink-0 text-[10px] text-ink-faint">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-2xs leading-4 text-ink-muted">
                      {item.body}
                    </span>
                    <span className="mt-1 block text-[10px] font-medium text-ink-faint">
                      {item.read ? 'Read' : 'Unread · click to mark read'}
                    </span>
                  </span>
                  {!item.read ? (
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
        <p className="text-[10px] text-ink-faint">Simulated alerts · no live feed</p>
        {notifications.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              clearNotifications()
              onClose()
            }}
            className="rounded px-1.5 py-1 text-[10px] font-medium text-ink-muted transition-colors hover:bg-[#F1F5F9] hover:text-ink"
          >
            Clear all
          </button>
        ) : null}
      </div>
    </div>
  )
}
