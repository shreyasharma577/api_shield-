
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import { loadFromAllWorkspaces } from '../services/workspaces'

type Check = {
  id: number
  status: string
  httpCode: number | null
  latencyMs: number
  error: string | null
  checkedAt: string
}

type HistoryItem = Check & {
  endpointName: string
  workspaceName: string
}

function History() {
  const [checks, setChecks] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadHistory() {
    try {
      setLoading(true)
      setError('')

      const endpoints = await loadFromAllWorkspaces<{ id: number; name: string }>(
        'endpoints'
      )

      const allChecks = await Promise.all(
        endpoints.map(async (endpoint) => {
          const result = await apiRequest(`/endpoints/${endpoint.id}/checks?limit=100`)

          return result.data.map((check: Check) => ({
            ...check,
            endpointName: endpoint.name,
            workspaceName: endpoint.workspaceName
          })) as HistoryItem[]
        })
      )

      setChecks(
        allChecks.flat().sort(
          (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime()
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load check history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  return (
    <div className="overview">
      <div className="overview-top">
        <div>
          <h1>Check History</h1>
          <p>Review previous API health checks.</p>
        </div>
        <button className="refresh-button" onClick={loadHistory}>Refresh</button>
      </div>

      {error && <p className="endpoint-error">{error}</p>}

      {loading ? <p>Loading history...</p> : checks.length === 0 ? (
        <div className="empty-state">
          <h3>No check history yet</h3>
          <p>Run a health check on an endpoint to see its history here.</p>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-scroll">
            <table className="endpoint-table">
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>Workspace</th>
                  <th>Status</th>
                  <th>HTTP Code</th>
                  <th>Latency</th>
                  <th>Checked At</th>
                </tr>
              </thead>
              <tbody>
                {checks.map((check) => (
                  <tr key={`${check.endpointName}-${check.id}`}>
                    <td>{check.endpointName}</td>
                    <td>{check.workspaceName}</td>
                    <td>{check.status}</td>
                    <td>{check.httpCode ?? '—'}</td>
                    <td>{check.latencyMs} ms</td>
                    <td>{new Date(check.checkedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default History
