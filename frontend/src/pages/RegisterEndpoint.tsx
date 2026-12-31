import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api'
import '../styles/monitoring.css'

function RegisterEndpoint() {
  const { workspaceId = '' } = useParams()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [expectedStatus, setExpectedStatus] = useState('200')
  const [latencyThresholdMs, setLatencyThresholdMs] = useState('800')
  const [timeoutMs, setTimeoutMs] = useState('5000')
  const [authorized, setAuthorized] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const dashboardPath = `/workspaces/${workspaceId}`

  async function registerEndpoint(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const result = await apiRequest(`/workspaces/${workspaceId}/endpoints`, {
        method: 'POST',
        body: JSON.stringify({
          name,
          url,
          method,
          expectedStatus: Number(expectedStatus),
          latencyThresholdMs: Number(latencyThresholdMs),
          timeoutMs: Number(timeoutMs),
          authorized
        })
      })

      navigate(`/endpoints/${result.data.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register endpoint')
      setSaving(false)
    }
  }

  return (
    <div className="mon-page">
      <div className="mon-crumbs">
        <Link className="mon-link" to={dashboardPath}>Back to all endpoints</Link>
      </div>

      <div className="mon-top">
        <h1>Register an endpoint</h1>
      </div>

      <div className="mon-register">
        <form onSubmit={registerEndpoint}>
          {error && <div className="endpoint-error" role="alert">{error}</div>}

          <label className="mon-field">
            Name
            <input
              className="mon-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Order history"
              maxLength={100}
              required
            />
          </label>

          <label className="mon-field">
            URL
            <input
              className="mon-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://demo-api.example/orders"
              maxLength={500}
              required
            />
          </label>

          <fieldset className="mon-field">
            <legend>Method</legend>
            <div className="mon-radios">
              <label>
                <input
                  type="radio"
                  name="method"
                  checked={method === 'GET'}
                  onChange={() => setMethod('GET')}
                />
                GET
              </label>
              <label>
                <input
                  type="radio"
                  name="method"
                  checked={method === 'HEAD'}
                  onChange={() => setMethod('HEAD')}
                />
                HEAD, for headers without the body
              </label>
            </div>
          </fieldset>

          <div className="mon-numbers">
            <label className="mon-field">
              Expected status code
              <input
                className="mon-input"
                type="number"
                min={100}
                max={599}
                value={expectedStatus}
                onChange={(e) => setExpectedStatus(e.target.value)}
                required
              />
            </label>
            <label className="mon-field">
              Slow above (ms)
              <input
                className="mon-input"
                type="number"
                min={50}
                max={10000}
                value={latencyThresholdMs}
                onChange={(e) => setLatencyThresholdMs(e.target.value)}
                required
              />
            </label>
            <label className="mon-field">
              Give up after (ms)
              <input
                className="mon-input"
                type="number"
                min={500}
                max={10000}
                value={timeoutMs}
                onChange={(e) => setTimeoutMs(e.target.value)}
                required
              />
            </label>
          </div>

          <label className="mon-consent">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
              required
            />
            <span>
              <strong>I own this API or have permission to test it.</strong>
              <span className="mon-muted">We save the time you confirmed this.</span>
            </span>
          </label>

          <div className="mon-form-actions">
            <button className="refresh-button" type="submit" disabled={saving}>
              {saving ? 'Registering...' : 'Register endpoint'}
            </button>
            <Link className="mon-link" to={dashboardPath}>Cancel</Link>
          </div>
        </form>

        <aside>
          <h2>What each check does</h2>
          <ol>
            <li>Sends one {method} request to your URL.</li>
            <li>
              Compares the status code with {expectedStatus || 'the one you expect'} and
              records how long the response took.
            </li>
            <li>
              Reads the response headers for HTTPS, security headers and exposed
              server details.
            </li>
          </ol>
          <p className="mon-muted">
            Use a public URL with no login or API key. Results are basic
            diagnostics, not a security audit.
          </p>
        </aside>
      </div>
    </div>
  )
}

export default RegisterEndpoint
