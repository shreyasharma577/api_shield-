
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

type Alert = {
  id: number
  endpointName: string
  status: string
  reason: string
  startedAt: string
  resolvedAt: string | null
}

function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadAlerts() {
    try {
      setLoading(true)
      setError('')

      const me = await apiRequest('/auth/me')
      const workspaceId = me.data.workspaceId
      const result = await apiRequest(`/workspaces/${workspaceId}/alerts`)

      setAlerts(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load alerts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAlerts()
  }, [])

  const filtered = alerts.filter((alert) => {
    if (filter === 'open') return !alert.resolvedAt
    if (filter === 'resolved') return !!alert.resolvedAt
    return true
  })

  return (
    <div className="overview">
      <div className="overview-top">
        <div>
          <h1>Alerts</h1>
          <p>Track degraded and unavailable API endpoints.</p>
        </div>
        <button className="refresh-button" onClick={loadAlerts}>Refresh</button>
      </div>

      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">All alerts</option>
        <option value="open">Open alerts</option>
        <option value="resolved">Resolved alerts</option>
      </select>

      {error && <p className="endpoint-error">{error}</p>}
      {loading ? <p>Loading alerts...</p> : (
        <div className="table-card">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No alerts found</h3>
              <p>Alerts will appear when monitored APIs become degraded or unavailable.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="endpoint-table">
                <thead>
                  <tr>
                    <th>Endpoint</th>
                    <th>Status</th>
                    <th>Reason</th>
                    <th>Started</th>
                    <th>State</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((alert) => (
                    <tr key={alert.id}>
                      <td>{alert.endpointName}</td>
                      <td>{alert.status}</td>
                      <td>{alert.reason}</td>
                      <td>{new Date(alert.startedAt).toLocaleString()}</td>
                      <td>{alert.resolvedAt ? 'Resolved' : 'Open'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Alerts
