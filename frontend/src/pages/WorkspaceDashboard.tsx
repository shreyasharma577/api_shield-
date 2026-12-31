import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Server } from 'lucide-react'
import CheckStrip from '../components/CheckStrip'
import HealthBadge from '../components/HealthBadge'
import LoadState from '../components/LoadState'
import { CheckResultsChart, LatencyBandChart } from '../components/MonitoringCharts'
import { useApi } from '../hooks/useApi'
import { apiRequest } from '../services/api'
import {
  describeStatuses,
  formatMs,
  plural,
  timeAgo,
  type Check,
  type EndpointWithChecks,
  type Summary,
  type Trend,
  type Workspace
} from '../utils/monitoring'
import '../styles/monitoring.css'

type Dashboard = {
  workspaces: Workspace[]
  summary: Summary
  trends: Trend[]
  endpoints: EndpointWithChecks[]
}

async function loadDashboard(workspaceId: string): Promise<Dashboard> {
  const [workspaces, summary, trends, endpoints] = await Promise.all([
    apiRequest('/workspaces'),
    apiRequest(`/workspaces/${workspaceId}/summary`),
    apiRequest(`/workspaces/${workspaceId}/trends`),
    apiRequest(`/workspaces/${workspaceId}/endpoints`)
  ])

  return {
    workspaces: workspaces.data,
    summary: summary.data,
    trends: trends.data,
    endpoints: endpoints.data
  }
}

function getHeadline({ totalEndpoints, up, slow, down }: Summary) {
  const is = (count: number) => (count === 1 ? 'is' : 'are')

  if (totalEndpoints === 0) return 'No endpoints yet'
  if (down && slow) return `${plural(down, 'endpoint')} ${is(down)} down, ${slow} ${is(slow)} slow`
  if (down) return `${plural(down, 'endpoint')} ${is(down)} down`
  if (slow) return `${plural(slow, 'endpoint')} ${is(slow)} slow`
  if (up === totalEndpoints) return 'All endpoints are up'
  if (up === 0) return 'No endpoints checked yet'
  return `${plural(up, 'endpoint')} ${is(up)} up, ${totalEndpoints - up} not checked`
}

function getSuccessRate(checks: Check[]) {
  if (checks.length === 0) return '—'

  const passed = checks.filter((check) => check.status !== 'DOWN').length
  return `${Math.round((passed / checks.length) * 100)}%`
}

function WorkspaceDashboard() {
  const { workspaceId = '' } = useParams()
  const navigate = useNavigate()
  const { data, error, reload } = useApi(`workspace-${workspaceId}`, () =>
    loadDashboard(workspaceId)
  )
  const [running, setRunning] = useState<number[]>([])
  const [checkError, setCheckError] = useState('')

  async function runCheck(endpointId: number) {
    setCheckError('')
    setRunning((current) => [...current, endpointId])

    try {
      await apiRequest(`/endpoints/${endpointId}/checks`, { method: 'POST' })
      reload()
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'Unable to run the check')
    } finally {
      setRunning((current) => current.filter((id) => id !== endpointId))
    }
  }

  if (!data) return <LoadState error={error} onRetry={reload} />

  const { workspaces, summary, trends, endpoints } = data
  const workspace = workspaces.find((item) => String(item.id) === workspaceId)
  const latest = trends[trends.length - 1]
  const securityTotal = endpoints.reduce((sum, item) => sum + item.securityTotal, 0)
  const securityPassed = endpoints.reduce((sum, item) => sum + item.securityPassed, 0)
  const registerPath = `/workspaces/${workspaceId}/register`

  return (
    <div className="mon-page">
      <div className="mon-crumbs">
        <Link className="mon-link" to="/workspaces">All workspaces</Link>
        <label>
          Workspace
          <select
            className="mon-input"
            value={workspaceId}
            onChange={(e) => {
              setCheckError('')
              navigate(`/workspaces/${e.target.value}`)
            }}
          >
            {workspaces.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mon-top">
        <div>
          <h1>{getHeadline(summary)}</h1>
          <p>
            {plural(summary.totalEndpoints, 'endpoint')} registered in {workspace?.name}
          </p>
        </div>
        <Link className="refresh-button mon-button" to={registerPath}>
          <Plus size={16} /> Register endpoint
        </Link>
      </div>

      {checkError && <div className="endpoint-error" role="alert">{checkError}</div>}

      <dl className="mon-stats">
        <div>
          <dt>Success rate, 24 hours</dt>
          <dd>{summary.successRate === null ? '—' : `${summary.successRate}%`}</dd>
        </div>
        <div>
          <dt>Average latency, 24 hours</dt>
          <dd>{formatMs(summary.averageLatencyMs)}</dd>
        </div>
        <div>
          <dt>Failed health checks, 24 hours</dt>
          <dd>{summary.failedChecks} of {summary.totalChecks}</dd>
        </div>
        <div>
          <dt>Failed security checks</dt>
          <dd>{securityTotal - securityPassed} of {securityTotal}</dd>
        </div>
      </dl>

      {latest && (
        <div className="mon-charts">
          <section className="mon-card">
            <h2>Response time, all endpoints</h2>
            <p className="mon-muted">
              Milliseconds. Line shows the average, band shows fastest to slowest.
              Latest: average {formatMs(latest.averageMs)}, slowest {formatMs(latest.slowestMs)}
            </p>
            <LatencyBandChart trends={trends} />
          </section>

          <section className="mon-card">
            <div className="mon-card-head">
              <div>
                <h2>Check results</h2>
                <p className="mon-muted">Now: {describeStatuses(summary)}</p>
              </div>
              <div className="mon-legend">
                <span className="up">Up</span>
                <span className="degraded">Slow</span>
                <span className="down">Down</span>
              </div>
            </div>
            <CheckResultsChart trends={trends} />
          </section>
        </div>
      )}

      <div className="table-card">
        <div className="table-heading">
          <h2>Endpoints</h2>
          <div className="mon-legend">
            <span className="up">Up</span>
            <span className="degraded">Slow</span>
            <span className="down">Down</span>
          </div>
        </div>

        {endpoints.length === 0 ? (
          <div className="empty-state">
            <Server size={30} />
            <h3>No endpoints in this workspace</h3>
            <p><Link className="mon-link" to={registerPath}>Register your first endpoint</Link></p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="endpoint-table mon-table">
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>Status</th>
                  <th>Last 20 checks</th>
                  <th>Latest</th>
                  <th>Success</th>
                  <th>Security</th>
                  <th>Last checked</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint) => {
                  const isRunning = running.includes(endpoint.id)

                  return (
                    <tr key={endpoint.id}>
                      <td>
                        <Link className="mon-link" to={`/endpoints/${endpoint.id}`}>
                          {endpoint.name}
                        </Link>
                        <div className="mon-url" title={endpoint.url}>
                          {endpoint.method} {endpoint.url.replace(/^https?:\/\//, '')}
                        </div>
                      </td>
                      <td><HealthBadge status={endpoint.lastStatus} /></td>
                      <td><CheckStrip checks={endpoint.recentChecks} /></td>
                      <td>{formatMs(endpoint.lastLatencyMs)}</td>
                      <td>{getSuccessRate(endpoint.recentChecks)}</td>
                      <td>
                        {endpoint.securityTotal === 0
                          ? '—'
                          : `${endpoint.securityPassed} of ${endpoint.securityTotal} pass`}
                      </td>
                      <td>
                        <div className="mon-muted">{timeAgo(endpoint.lastCheckedAt)}</div>
                        <button
                          className="mon-secondary"
                          onClick={() => runCheck(endpoint.id)}
                          disabled={isRunning}
                          aria-label={`Run check on ${endpoint.name}`}
                        >
                          {isRunning ? 'Checking...' : 'Run check'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mon-muted">Results are basic diagnostics, not a security audit.</p>
    </div>
  )
}

export default WorkspaceDashboard
