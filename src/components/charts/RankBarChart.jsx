import { useId } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { fmt } from '@/lib/format'

const ROW_HEIGHT = 36
const CHART_CONFIG = { value: { label: 'V' } }

export function RankBarChart({ data, tone }) {
  const gradientId = `rank-${useId().replace(/:/g, '')}`
  const fill = tone === 'top' ? `url(#${gradientId})` : 'var(--color-brand-300)'

  return (
    <ChartContainer
      config={CHART_CONFIG}
      className="aspect-auto w-full"
      style={{ height: data.length * ROW_HEIGHT + 16 }}
    >
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 56, bottom: 8, left: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-brand-800)" />
            <stop offset="100%" stopColor="var(--color-brand-500)" />
          </linearGradient>
        </defs>
        <CartesianGrid horizontal={false} stroke="var(--color-border)" />
        <XAxis type="number" domain={[0, 1]} hide />
        <YAxis
          type="category"
          dataKey="label"
          width={190}
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 13 }}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_, payload) => payload[0]?.payload.fullLabel}
              formatter={(value) => `V ${fmt(value)}`}
            />
          }
        />
        <Bar dataKey="value" fill={fill} barSize={20} radius={10}>
          <LabelList
            dataKey="value"
            position="right"
            formatter={(value) => fmt(value)}
            className="fill-ink"
            fontSize={12}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
