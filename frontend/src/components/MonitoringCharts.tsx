import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import {
  formatMs,
  formatTime,
  STATUS_COLOR,
  STATUS_LABEL,
  type Check,
  type Trend
} from '../utils/monitoring'

const LINE = '#60a5fa'
const GRID = '#242a36'
const SURFACE = '#11151e'
const AXIS_WIDTH = 46
const MARGIN = { top: 8, right: 12, bottom: 4, left: 0 }

const yAxis = {
  interval: 0 as const,
  width: AXIS_WIDTH,
  axisLine: false,
  tickLine: false,
  tick: { fill: '#9299a8', fontSize: 12 },
  tickFormatter: (value: number) => value.toLocaleString()
}

const xAxis = {
  tick: false,
  tickLine: false,
  height: 1,
  axisLine: { stroke: '#3b4350' }
}

function TimeRange({ from, to }: { from: string; to: string }) {
  return (
    <div className="mon-time-range" style={{ paddingLeft: AXIS_WIDTH }}>
      <span>{formatTime(from)}</span>
      {from !== to && <span>{formatTime(to)}</span>}
    </div>
  )
}

type TipProps = { title: string; rows: [string, string][] }

function Tip({ title, rows }: TipProps) {
  return (
    <div className="mon-tooltip">
      <span>{title}</span>
      {rows.map(([name, value]) => (
        <div key={name}>
          {name} <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}

// Average response time, inside a band from the fastest to the slowest
export function LatencyBandChart({ trends }: { trends: Trend[] }) {
  const data = trends.map((trend) => ({
    ...trend,
    band: [trend.fastestMs, trend.slowestMs]
  }))
  const single = data.length === 1

  return (
    <>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data} margin={MARGIN}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="time" {...xAxis} />
          <YAxis {...yAxis} />
          <Tooltip
            cursor={{ stroke: '#717988' }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as Trend | undefined
              if (!active || !point) return null
              return (
                <Tip
                  title={formatTime(point.time)}
                  rows={[
                    ['Slowest', formatMs(point.slowestMs)],
                    ['Average', formatMs(point.averageMs)],
                    ['Fastest', formatMs(point.fastestMs)]
                  ]}
                />
              )
            }}
          />
          <Area
            dataKey="band"
            stroke={LINE}
            strokeOpacity={0.5}
            fill={LINE}
            fillOpacity={0.16}
            dot={single}
            activeDot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="averageMs"
            stroke={LINE}
            strokeWidth={2}
            dot={single}
            activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <TimeRange from={trends[0].time} to={trends[trends.length - 1].time} />
    </>
  )
}

// How many checks were up, slow and down at each point in time
export function CheckResultsChart({ trends }: { trends: Trend[] }) {
  const bar = {
    stackId: 'checks',
    stroke: SURFACE,
    strokeWidth: 2,
    maxBarSize: 24,
    isAnimationActive: false
  }

  return (
    <>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={trends} margin={MARGIN} barCategoryGap={1}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="time" {...xAxis} />
          <YAxis {...yAxis} allowDecimals={false} />
          <Tooltip
            cursor={{ fill: '#ffffff', fillOpacity: 0.05 }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as Trend | undefined
              if (!active || !point) return null
              return (
                <Tip
                  title={formatTime(point.time)}
                  rows={[
                    ['Down', String(point.down)],
                    ['Slow', String(point.slow)],
                    ['Up', String(point.up)]
                  ]}
                />
              )
            }}
          />
          <Bar dataKey="up" fill={STATUS_COLOR.UP} {...bar} />
          <Bar dataKey="slow" fill={STATUS_COLOR.DEGRADED} {...bar} />
          <Bar dataKey="down" fill={STATUS_COLOR.DOWN} {...bar} />
        </BarChart>
      </ResponsiveContainer>
      <TimeRange from={trends[0].time} to={trends[trends.length - 1].time} />
    </>
  )
}

type DotProps = { cx?: number; cy?: number; payload?: Check }

// Circle, triangle or cross, so a result never depends on color alone
function StatusDot({ cx, cy, payload }: DotProps) {
  if (cx === undefined || cy === undefined || !payload) return null

  const color = STATUS_COLOR[payload.status]

  if (payload.status === 'UP') {
    return <circle cx={cx} cy={cy} r={4.5} fill={color} stroke={SURFACE} strokeWidth={2} />
  }

  if (payload.status === 'DEGRADED') {
    return (
      <path
        d={`M${cx} ${cy - 6}l6 10.5h-12z`}
        fill={color}
        stroke={SURFACE}
        strokeWidth={1.5}
      />
    )
  }

  return (
    <path
      d={`M${cx - 4} ${cy - 4}l8 8m0-8l-8 8`}
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  )
}

type ResponseTimeProps = {
  checks: Check[] // oldest first
  limit: number
}

export function ResponseTimeChart({ checks, limit }: ResponseTimeProps) {
  const slowest = Math.max(...checks.map((check) => check.latencyMs))
  // Keep the slow limit in view, with some room above it
  const step = Math.max(slowest, limit) > 2000 ? 1000 : 200
  const top = Math.ceil((Math.max(slowest, limit) * 1.15) / step) * step

  return (
    <>
      <ResponsiveContainer width="100%" height={270}>
        <ComposedChart data={checks} margin={MARGIN}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <ReferenceArea y1={limit} y2={top} fill={STATUS_COLOR.DEGRADED} fillOpacity={0.08} />
          <XAxis dataKey="id" {...xAxis} padding={{ left: 10, right: 10 }} />
          <YAxis {...yAxis} domain={[0, top]} />
          <Tooltip
            cursor={{ stroke: '#717988' }}
            content={({ active, payload }) => {
              const check = payload?.[0]?.payload as Check | undefined
              if (!active || !check) return null
              return (
                <Tip
                  title={formatTime(check.checkedAt)}
                  rows={[
                    ['Result', STATUS_LABEL[check.status]],
                    ['Latency', formatMs(check.latencyMs)]
                  ]}
                />
              )
            }}
          />
          <Area
            dataKey="latencyMs"
            stroke={LINE}
            strokeWidth={2}
            fill={LINE}
            fillOpacity={0.12}
            dot={(props) => <StatusDot key={props.key} cx={props.cx} cy={props.cy} payload={props.payload} />}
            isAnimationActive={false}
          />
          <ReferenceLine
            y={limit}
            stroke={STATUS_COLOR.DEGRADED}
            strokeDasharray="5 4"
            label={{
              value: `Slow above ${formatMs(limit)}`,
              position: 'insideBottomLeft',
              fill: '#fbbf24',
              fontSize: 12
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <TimeRange
        from={checks[0].checkedAt}
        to={checks[checks.length - 1].checkedAt}
      />
    </>
  )
}
