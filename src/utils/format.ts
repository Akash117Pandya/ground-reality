const numberFormatter = new Intl.NumberFormat('en-IN')
const compactFormatter = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})
const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const monthFormatter = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' })

/** 12500 -> "12,500" */
export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

/** 12500 -> "12.5K" */
export function formatCompact(value: number): string {
  return compactFormatter.format(value)
}

/** ISO date -> "12 Dec 2026" */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

/** ISO date -> "12 Dec 2026, 09:40 am" */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

/** ISO date -> "Dec 26" */
export function formatMonth(iso: string): string {
  return monthFormatter.format(new Date(iso))
}

/** 0.873 -> "87%" */
export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`
}

/** 3 -> "+3" ; -2 -> "-2" */
export function formatSigned(value: number): string {
  return `${value > 0 ? '+' : ''}${value}`
}

/** "12 min ago", "3 hours ago", "5 days ago" */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`
  return formatDate(iso)
}

export function formatCoordinate(latitude: number, longitude: number): string {
  return `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`
}
