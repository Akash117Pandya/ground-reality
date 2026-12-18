import {
  AlertTriangle,
  Bot,
  ClipboardList,
  Database,
  FileText,
  GitCompare,
  LayoutDashboard,
  Map,
  MapPin,
  Megaphone,
  MessagesSquare,
  Newspaper,
  Search,
  Settings,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  MapPin,
  AlertTriangle,
  Bot,
  MessagesSquare,
  Newspaper,
  ClipboardList,
  Megaphone,
  Search,
  Map,
  TrendingUp,
  GitCompare,
  FileText,
  Database,
  Workflow,
  Settings,
}

export function Icon({
  name,
  size = 18,
  className,
  strokeWidth = 1.8,
}: {
  name: string
  size?: number
  className?: string
  strokeWidth?: number
}) {
  const Component = iconMap[name] ?? LayoutDashboard
  return <Component size={size} className={className} strokeWidth={strokeWidth} aria-hidden />
}
