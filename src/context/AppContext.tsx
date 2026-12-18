import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { constituencies, DEFAULT_CUSTOM_RANGE } from '@/data'
import type { DateRangeValue } from '@/constants/navigation'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { Constituency } from '@/types'

/** Explicit data environment. Synthetic and real-world records are never blended silently. */
export type DataMode = 'synthetic' | 'real' | 'combined'

export const DATA_MODE_LABELS: Record<DataMode, string> = {
  synthetic: 'Synthetic Demonstration Data',
  real: 'Real-World Research Data',
  combined: 'Combined View',
}

export type NotificationKind = 'issue' | 'alert' | 'news' | 'ai' | 'system'

export interface AppNotification {
  id: string
  title: string
  body: string
  timestamp: string
  kind: NotificationKind
  read: boolean
}

interface AppContextValue {
  constituencies: Constituency[]
  /** Null means the "All Constituencies" scope. */
  selectedConstituency: Constituency | null
  /** Empty string means the "All Constituencies" scope. */
  selectedConstituencyId: string
  setSelectedConstituencyId: (id: string) => void
  selectedDateRange: DateRangeValue
  setSelectedDateRange: (range: DateRangeValue) => void
  /** Data environment selector. Defaults to the synthetic demonstration dataset. */
  dataMode: DataMode
  setDataMode: (mode: DataMode) => void
  /** Real-world state filter. Empty string means all states. */
  selectedState: string
  setSelectedState: (state: string) => void
  customRange: { start: string; end: string }
  setCustomRange: (range: { start: string; end: string }) => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  mobileNavOpen: boolean
  setMobileNavOpen: (open: boolean) => void
  notifications: AppNotification[]
  unreadCount: number
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  clearNotifications: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

/** Sample notifications for the prototype. All content is synthetic. */
const seedNotifications: AppNotification[] = [
  {
    id: 'NTF-01',
    title: 'New water supply issue detected',
    body: 'Irregular piped water reported in Ward 12 and Ward 14 of Nandipur East.',
    timestamp: '2026-12-12T08:05:00+05:30',
    kind: 'issue',
    read: false,
  },
  {
    id: 'NTF-02',
    title: 'Complaint volume increased',
    body: 'Road complaints in Market Road, Nandipur East rose 34% in the last 24 hours.',
    timestamp: '2026-12-12T07:45:00+05:30',
    kind: 'alert',
    read: false,
  },
  {
    id: 'NTF-03',
    title: 'New local news article detected',
    body: 'Nandipur Daily Ledger: “Market Road repairs delayed for a third month”.',
    timestamp: '2026-12-12T07:10:00+05:30',
    kind: 'news',
    read: false,
  },
  {
    id: 'NTF-04',
    title: 'AI analysis completed',
    body: 'Duplicate complaint clustering finished with 87% confidence on 41 road reports.',
    timestamp: '2026-12-12T04:30:00+05:30',
    kind: 'ai',
    read: true,
  },
  {
    id: 'NTF-05',
    title: 'Data processing task completed',
    body: 'Nightly ingestion of 5 simulated sources finished without validation errors.',
    timestamp: '2026-12-12T02:15:00+05:30',
    kind: 'system',
    read: true,
  },
]

export function AppProvider({ children }: { children: ReactNode }) {
  // Empty string is a valid state: "All Constituencies".
  const [selectedConstituencyId, setSelectedConstituencyId] = useLocalStorage<string>(
    'cp.constituency',
    '',
  )
  const [selectedDateRange, setSelectedDateRange] = useLocalStorage<DateRangeValue>(
    'cp.dateRange',
    '30d',
  )
  const [dataMode, setDataMode] = useLocalStorage<DataMode>('cp.dataMode', 'synthetic')
  const [selectedState, setSelectedState] = useLocalStorage<string>('cp.realState', '')
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage<boolean>(
    'cp.sidebarCollapsed',
    false,
  )
  const [customRange, setCustomRange] = useLocalStorage<{ start: string; end: string }>(
    'cp.customRange',
    DEFAULT_CUSTOM_RANGE,
  )
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications)

  const resolvedConstituencyId = useMemo(() => {
    const match = constituencies.find((item) => item.constituency_id === selectedConstituencyId)
    return match ? match.constituency_id : ''
  }, [selectedConstituencyId])

  const selectedConstituency = useMemo(
    () =>
      resolvedConstituencyId
        ? (constituencies.find((item) => item.constituency_id === resolvedConstituencyId) ?? null)
        : null,
    [resolvedConstituencyId],
  )

  const toggleSidebar = useCallback(
    () => setSidebarCollapsed(!sidebarCollapsed),
    [setSidebarCollapsed, sidebarCollapsed],
  )

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, read: true } : item)),
    )
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((items) => items.map((item) => ({ ...item, read: true })))
  }, [])

  const clearNotifications = useCallback(() => setNotifications([]), [])

  const unreadCount = notifications.filter((item) => !item.read).length

  const value = useMemo<AppContextValue>(
    () => ({
      constituencies,
      selectedConstituency,
      selectedConstituencyId: resolvedConstituencyId,
      setSelectedConstituencyId,
      selectedDateRange,
      setSelectedDateRange,
      dataMode,
      setDataMode,
      selectedState,
      setSelectedState,
      customRange,
      setCustomRange,
      sidebarCollapsed,
      toggleSidebar,
      mobileNavOpen,
      setMobileNavOpen,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
    }),
    [
      selectedConstituency,
      resolvedConstituencyId,
      setSelectedConstituencyId,
      selectedDateRange,
      setSelectedDateRange,
      dataMode,
      setDataMode,
      selectedState,
      setSelectedState,
      customRange,
      setCustomRange,
      sidebarCollapsed,
      toggleSidebar,
      mobileNavOpen,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
