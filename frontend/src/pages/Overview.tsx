
import { useEffect, useState } from 'react'
import {
  Activity,
  Server,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  RefreshCw
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
import '../styles/monitoring.css'

type Summary = {
  totalEndpoints: number
  up: number
  slow: number
  down: number
  totalChecks: number
  failedChecks: number
  successRate: number | null
  averageLatencyMs: number | null
}

type Endpoint = {
  id: number
  name: string
  url: string
  lastStatus: string | null
  lastLatencyMs: number | null
}

function Overview() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadDashboard() {
    try {
      setLoading(true)
      setError('')

      const me = await apiRequest('/auth/me')
      const workspaceId = me.data.workspaceId

      const [summaryResult, endpointResult] = await Promise.all([
        apiRequest(`/workspaces/${workspaceId}/summary`),
        apiRequest(`/workspaces/${workspaceId}/endpoints`)
      ])

      setSummary(summaryResult.data)
      setEndpoints(endpointResult.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const cards = [
    {
      title: 'Total Endpoints',
      value: summary?.totalEndpoints ?? 0,
      icon: Server,
      color: '#60a5fa'
    },
    {
      title: 'Healthy',
      value: summary?.up ?? 0,
      icon: CheckCircle2,
      color: '#22c55e'
    },
    {
      title: 'Degraded',
      value: summary?.slow ?? 0,
      icon: AlertTriangle,
      color: '#f59e0b'
    },
    {
      title: 'Down',
      value: summary?.down ?? 0,
      icon: XCircle,
      color: '#ef4444'
    }
  ]

  if (loading) {
    return <div className="dashboard-message">Loading dashboard...</div>
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button onClick={loadDashboard}>
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    )
  }

  return (
    <div className="overview">
      <div className="overview-top">
        <div>
          <h1>Overview</h1>
          <p>Here's what's happening with your APIs.</p>
        </div>

        <button className="refresh-button" onClick={loadDashboard}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div className="stat-card" key={card.title}>
              <div className="stat-top">
                <span>{card.title}</span>
                <Icon size={20} color={card.color} />
              </div>
              <h2>{card.value}</h2>
              <span className="stat-caption">Current workspace</span>
            </div>
          )
        })}
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">
            <Activity size={20} />
          </div>
          <div>
            <p>Total checks (24h)</p>
            <h2>{summary?.totalChecks ?? 0}</h2>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p>Success rate</p>
            <h2>
              {summary?.successRate === null
                ? 'N/A'
                : `${summary?.successRate ?? 0}%`}
            </h2>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">
            <Clock size={20} />
          </div>
          <div>
            <p>Average latency</p>
            <h2>
              {summary?.averageLatencyMs == null
                ? 'N/A'
                : `${summary.averageLatencyMs} ms`}
            </h2>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-heading">
          <div>
            <h2>Monitored Endpoints</h2>
            <p>Health status of your registered APIs</p>
          </div>
          <span>{endpoints.length} endpoints</span>
        </div>

        {endpoints.length === 0 ? (
          <div className="empty-state">
            <Server size={30} />
            <h3>No endpoints yet</h3>
            <p>Add your first API endpoint to start monitoring.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="endpoint-table">
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>URL</th>
                  <th>Status</th>
                  <th>Latency</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint) => (
                  <tr key={endpoint.id}>
                    <td>
                      <Link className="mon-link" to={`/endpoints/${endpoint.id}`}>
                        {endpoint.name}
                      </Link>
                    </td>
                    <td className="endpoint-url">{endpoint.url}</td>
                    <td>
                      <span className={`health-status ${(endpoint.lastStatus || 'pending').toLowerCase()}`}>
                        <span className="health-dot"></span>
                        {endpoint.lastStatus || 'NOT CHECKED'}
                      </span>
                    </td>
                    <td>
                      {endpoint.lastLatencyMs == null
                        ? '—'
                        : `${endpoint.lastLatencyMs} ms`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Overview
