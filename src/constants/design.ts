import type { Severity } from '@/types'

export const chartColors = {
  teal: '#0F766E',
  blue: '#3976C6',
  navy: '#142238',
  success: '#15803D',
  warning: '#D97706',
  danger: '#DC2626',
  grid: '#E2E8F0',
  axis: '#94A3B8',
  third: '#7C83C8',
  fourth: '#D97706',
  fifth: '#15803D',
  sixth: '#64748B',
  seventh: '#0891B2',
  eighth: '#B46CA5',
}

export const chartSeries = [
  '#0F766E',
  '#3976C6',
  '#7C83C8',
  '#D97706',
  '#15803D',
  '#64748B',
  '#0891B2',
  '#B46CA5',
]

export const severityStyles: Record<
  Severity,
  { label: string; dot: string; badge: string; text: string }
> = {
  critical: {
    label: 'Critical',
    dot: 'bg-danger',
    badge: 'bg-danger-soft text-danger border-[#FECACA]',
    text: 'text-danger',
  },
  high: {
    label: 'High',
    dot: 'bg-warning',
    badge: 'bg-warning-soft text-warning border-[#FDE68A]',
    text: 'text-warning',
  },
  medium: {
    label: 'Medium',
    dot: 'bg-info',
    badge: 'bg-info-soft text-info border-[#BFDBFE]',
    text: 'text-info',
  },
  low: {
    label: 'Low',
    dot: 'bg-success',
    badge: 'bg-success-soft text-success border-[#BBF7D0]',
    text: 'text-success',
  },
}

export const categoryColors: Record<string, string> = {
  'Water Supply': '#0F766E',
  'Road Infrastructure': '#3976C6',
  'Traffic Congestion': '#DC2626',
  Electricity: '#D97706',
  'Waste Management': '#15803D',
  Healthcare: '#7C83C8',
  Education: '#B46CA5',
  Employment: '#64748B',
  'Public Transport': '#0891B2',
  Sanitation: '#64748B',
}

export const mapCategoryColors: Record<string, string> = {
  'Water Supply': '#0F766E',
  'Road Infrastructure': '#3976C6',
  Electricity: '#D97706',
  Traffic: '#DC2626',
  Healthcare: '#7C83C8',
  'Waste Management': '#15803D',
  Sanitation: '#64748B',
  'Public Transport': '#0891B2',
  Education: '#B46CA5',
}