export type Status = 'UP' | 'DEGRADED' | 'DOWN'

export type Workspace = { id: number; name: string }

export type Check = {
  id: number
  status: Status
  httpCode: number | null
  latencyMs: number
  error: string | null
  checkedAt: string
}

export type Endpoint = {
  id: number
  workspaceId: number
  name: string
  url: string
  method: string
  latencyThresholdMs: number
  lastStatus: Status | null
  lastLatencyMs: number | null
  lastCheckedAt: string | null
}

// The workspace list also carries each endpoint's checks, newest first
export type EndpointWithChecks = Endpoint & {
  recentChecks: Check[]
  securityPassed: number
  securityTotal: number
}

export type Finding = {
  rule: string
  passed: boolean
  severity: string
  fix: string
}

export type Summary = {
  totalEndpoints: number
  up: number
  slow: number
  down: number
  totalChecks: number
  failedChecks: number
  successRate: number | null
  averageLatencyMs: number | null
}

export type Trend = {
  time: string
  fastestMs: number
  averageMs: number
  slowestMs: number
  up: number
  slow: number
  down: number
}

export const STATUS_LABEL: Record<Status, string> = {
  UP: 'Up',
  DEGRADED: 'Slow',
  DOWN: 'Down'
}

// Chart fills, picked to stay distinct for color-blind users. Same as monitoring.css
export const STATUS_COLOR: Record<Status, string> = {
  UP: '#0a9080',
  DEGRADED: '#c98a10',
  DOWN: '#d03b3b'
}

export function formatMs(value: number | null) {
  return value === null ? '—' : `${value.toLocaleString()} ms`
}

// "8:40 AM" today, "Dec 30, 8:40 AM" on any other day
export function formatTime(value: string) {
  const date = new Date(value)
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

  if (date.toDateString() === new Date().toDateString()) return time

  const day = date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  return `${day}, ${time}`
}

export function timeAgo(value: string | null) {
  if (!value) return 'Never'

  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`
  return `${Math.floor(minutes / (24 * 60))} d ago`
}

export function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// "2 up, 1 slow, 1 down", leaving out the zeros
export function describeStatuses(summary: Summary) {
  const parts = [
    summary.up && `${summary.up} up`,
    summary.slow && `${summary.slow} slow`,
    summary.down && `${summary.down} down`
  ].filter(Boolean)

  const unchecked =
    summary.totalEndpoints - summary.up - summary.slow - summary.down
  if (unchecked > 0) parts.push(`${unchecked} not checked`)

  return parts.join(', ')
}
