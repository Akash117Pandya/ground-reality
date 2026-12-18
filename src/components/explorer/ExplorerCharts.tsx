import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { Badge } from '@/components/common/Badge'
import { categoryColors } from '@/constants/design'
import { formatNumber } from '@/utils/format'
import type {
  LocalityCategoryPoint,
  SeverityAreaPoint,
  WardSeriesPoint,
} from '@/utils/geoAnalytics'
import type { IssueCategory } from '@/types'

const tooltipStyle = {
  fontSize: 11,
  borderRadius: 8,
  border: '1px solid #E2E8F0',
  boxShadow: '0 4px 16px rgba(16,29,53,0.10)',
}

const legendStyle = {
  fontSize: 10,
  color: '#64748B',
  width: '100%',
  maxWidth: '100%',
  display: 'flex',
  flexWrap: 'wrap' as const,
  justifyContent: 'center',
  columnGap: 10,
  rowGap: 2,
}

export function WardBarChart({ data }: { data: WardSeriesPoint[] }) {
  const rows = data.slice().reverse()
  return (
    <ChartContainer
      title="Reports by Ward"
      subtitle="Highest reporting wards in the current scope"
      height={300}
      empty={data.length === 0}
      emptyMessage="No ward activity matches the current filters."
      action={<Badge tone="outline">{data.length} wards</Badge>}
      footnote="Raw synthetic mentions after geography, date and attribute filters."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid stroke="#EEF1F6" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={158}
            tick={{ fill: '#64748B', fontSize: 9 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: '#F8FAFC' }}
            contentStyle={tooltipStyle}
            formatter={(value) => [formatNumber(Number(value)), 'Reports']}
          />
          <Bar dataKey="reports" fill="#0F766E" radius={[0, 4, 4, 0]} barSize={13} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

export function LocalityCategoryChart({
  data,
  categories,
}: {
  data: LocalityCategoryPoint[]
  categories: IssueCategory[]
}) {
  const rows = data.slice().reverse()
  return (
    <ChartContainer
      title="Issue Category by Location"
      subtitle="Stacked category mix for the top reporting localities"
      height={340}
      empty={data.length === 0}
      emptyMessage="No locality has activity for the current filters."
      action={<Badge tone="outline">{categories.length} categories</Badge>}
      footnote="Each locality is assigned deterministically to a synthetic record set, not to a real neighbourhood."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid stroke="#EEF1F6" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="locality"
            width={138}
            tick={{ fill: '#64748B', fontSize: 9 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={legendStyle} />
          {categories.map((category) => (
            <Bar
              key={category}
              dataKey={category}
              name={category}
              stackId="categories"
              fill={categoryColors[category] ?? '#64748B'}
              barSize={16}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

const severitySeries = [
  { key: 'critical', label: 'Critical', color: '#DC2626' },
  { key: 'high', label: 'High', color: '#D97706' },
  { key: 'medium', label: 'Medium', color: '#3976C6' },
  { key: 'low', label: 'Low', color: '#15803D' },
] as const

export function SeverityDistributionChart({ data }: { data: SeverityAreaPoint[] }) {
  const rows = data.slice().reverse()
  return (
    <ChartContainer
      title="Geographic Severity Distribution"
      subtitle="Severity mix by area for the current filters"
      height={300}
      empty={data.length === 0}
      emptyMessage="No severity data for these filters."
      action={<Badge tone="outline">{data.length} areas</Badge>}
      footnote="Severity comes from the linked synthetic issue cluster, not from report volume alone."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid stroke="#EEF1F6" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="area"
            width={166}
            tick={{ fill: '#64748B', fontSize: 9 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={legendStyle} />
          {severitySeries.map((series) => (
            <Bar
              key={series.key}
              dataKey={series.key}
              name={series.label}
              stackId="severity"
              fill={series.color}
              barSize={16}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
