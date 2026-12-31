
import { useEffect, useState } from 'react'
import { Plus, RefreshCw, Trash2, Server, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'
import '../styles/monitoring.css'

type Endpoint = {
  id: number
  name: string
  url: string
  method: string
  lastStatus: string | null
  lastLatencyMs: number | null
}

function Endpoints() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [authorized, setAuthorized] = useState(false)

  async function loadEndpoints() {
    try {
      setLoading(true)
      setError('')

      const me = await apiRequest('/auth/me')
      const workspaceId = me.data.workspaceId

      const result = await apiRequest(`/workspaces/${workspaceId}/endpoints`)
      setEndpoints(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load endpoints')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEndpoints()
  }, [])

  async function addEndpoint(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      const me = await apiRequest('/auth/me')
      const workspaceId = me.data.workspaceId

      await apiRequest(`/workspaces/${workspaceId}/endpoints`, {
        method: 'POST',
        body: JSON.stringify({
          name,
          url,
          method,
          authorized,
          expectedStatus: 200,
          latencyThresholdMs: 800,
          timeoutMs: 5000
        })
      })

      setMessage('Endpoint added successfully.')
      setName('')
      setUrl('')
      setMethod('GET')
      setAuthorized(false)
      setShowForm(false)
      await loadEndpoints()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add endpoint')
    }
  }

  async function runCheck(id: number) {
    setError('')
    setMessage('')

    try {
      await apiRequest(`/endpoints/${id}/checks`, {
        method: 'POST'
      })

      setMessage('Health check completed.')
      await loadEndpoints()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Health check failed')
    }
  }

  async function deleteEndpoint(id: number) {
    if (!window.confirm('Are you sure you want to delete this endpoint?')) return

    try {
      await apiRequest(`/endpoints/${id}`, {
        method: 'DELETE'
      })

      setMessage('Endpoint deleted successfully.')
      await loadEndpoints()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete endpoint')
    }
  }

  return (
    <div className="endpoints-page">
      <div className="overview-top">
        <div>
          <h1>Endpoints</h1>
          <p>Register, monitor and manage your API endpoints.</p>
        </div>

        <button className="refresh-button" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Add Endpoint
        </button>
      </div>

      {error && <div className="endpoint-error">{error}</div>}
      {message && <div className="endpoint-message">{message}</div>}

      {showForm && (
        <div className="form-card">
          <div className="form-heading">
            <h2>Register New Endpoint</h2>
            <button className="close-button" onClick={() => setShowForm(false)}>
              <X size={19} />
            </button>
          </div>

          <form onSubmit={addEndpoint}>
            <label>Endpoint Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Production API"
              required
            />

            <label>API URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/api"
              required
            />

            <label>HTTP Method</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="GET">GET</option>
              <option value="HEAD">HEAD</option>
            </select>

            <label className="authorization-label">
              <input
                type="checkbox"
                checked={authorized}
                onChange={(e) => setAuthorized(e.target.checked)}
                required
              />
              I confirm that I own this API or have permission to monitor it.
            </label>

            <button className="refresh-button" type="submit">
              <Plus size={16} /> Register Endpoint
            </button>
          </form>
        </div>
      )}

      <div className="endpoint-list-card">
        <div className="table-heading">
          <div>
            <h2>Registered APIs</h2>
            <p>Your monitored endpoints</p>
          </div>
          <button className="icon-button" onClick={loadEndpoints}>
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading endpoints...</div>
        ) : endpoints.length === 0 ? (
          <div className="empty-state">
            <Server size={30} />
            <h3>No endpoints registered</h3>
            <p>Click Add Endpoint to register your first API.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="endpoint-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>URL</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Latency</th>
                  <th>Actions</th>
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
                    <td>{endpoint.method}</td>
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
                    <td>
                      <div className="endpoint-actions">
                        <button
                          className="icon-button"
                          title="Run health check"
                          onClick={() => runCheck(endpoint.id)}
                        >
                          <RefreshCw size={15} />
                        </button>

                        <button
                          className="icon-button delete-button"
                          title="Delete endpoint"
                          onClick={() => deleteEndpoint(endpoint.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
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

export default Endpoints
