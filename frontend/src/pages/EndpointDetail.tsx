import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, Play, XCircle } from 'lucide-react'
import HealthBadge from '../components/HealthBadge'
import LoadState from '../components/LoadState'
import { ResponseTimeChart } from '../components/MonitoringCharts'
import { useApi } from '../hooks/useApi'
import { apiRequest } from '../services/api'
import {
  formatMs,
  formatTime,
  STATUS_LABEL,
  type Check,
  type Endpoint,
  type Finding,
  type Status
} from '../utils/monitoring'
import '../styles/monitoring.css'

const SHORT_LIST = 6
const STATUSES: Status[] = ['UP', 'DEGRADED', 'DOWN']

// What each backend security rule means, when it passes and when it fails
const RULES: Record<string, { pass: [string, string]; fail: [string, string] }> = {
  HTTPS: {
    pass: ['HTTPS', 'Traffic is encrypted.'],
    fail: ['HTTPS missing', 'Traffic can be read on the way.']
  },
  STRICT_TRANSPORT_SECURITY: {
    pass: ['Strict-Transport-Security', 'Browsers will always use HTTPS.'],
    fail: ['Strict-Transport-Security missing', 'Browsers may still use plain HTTP.']
  },
  X_CONTENT_TYPE_OPTIONS: {
    pass: ['X-Content-Type-Options', 'Browsers will not guess the content type.'],
    fail: ['X-Content-Type-Options missing', 'Browsers may guess the content type.']
  },
  X_POWERED_BY: {
    pass: ['X-Powered-By hidden', 'The framework is not revealed.'],
    fail: ['X-Powered-By exposed', 'The response reveals the framework.']
  },
  SERVER_VERSION: {
    pass: ['Server version hidden', 'No version number is revealed.'],
    fail: ['Server version exposed', 'The Server header reveals a version number.']
  }
}

type Detail = {
  endpoint: Endpoint & { findings: Finding[] }
  checks: Check[] // newest first
  siblings: Endpoint[]
}

async function loadDetail(endpointId: string): Promise<Detail> {
  const [endpoint, checks] = await Promise.all([
    apiRequest(`/endpoints/${endpointId}`),
    apiRequest(`/endpoints/${endpointId}/checks?limit=20`)
  ])
  const siblings = await apiRequest(
    `/workspaces/${endpoint.data.workspaceId}/endpoints`
  )

  return { endpoint: endpoint.data, checks: checks.data, siblings: siblings.data }
}

function describeLatest(check: Check | undefined) {
  if (!check) return 'Not checked yet. Run a check to see its status.'
  if (check.status === 'DOWN') return `The latest check failed: ${check.error}.`
  if (check.status === 'DEGRADED') {
    return `The latest check took ${formatMs(check.latencyMs)}. ${check.error}.`
  }
  return `The latest check passed in ${formatMs(check.latencyMs)}.`
}

function SecurityItem({ finding }: { finding: Finding }) {
  const rule = RULES[finding.rule]
  const [title, detail] = rule?.[finding.passed ? 'pass' : 'fail'] ?? [finding.rule, '']
  const Icon = finding.passed ? CheckCircle2 : XCircle

  return (
    <li className={finding.passed ? 'passed' : 'failed'}>
      <Icon size={18} role="img" aria-label={finding.passed ? 'Passed' : 'Failed'} />
      <div>
        <strong>{title}</strong>
        <p className="mon-muted">{detail}</p>
        {!finding.passed && (
          <p className="mon-fix">
            <strong>{finding.severity} severity.</strong> {finding.fix}
          </p>
        )}
      </div>
    </li>
  )
}

type LimitProps = { endpoint: Endpoint; onSaved: () => void }

function SlowLimitForm({ endpoint, onSaved }: LimitProps) {
  const [value, setValue] = useState(String(endpoint.latencyThresholdMs))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const changed = value !== String(endpoint.latencyThresholdMs)

  async function saveLimit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      await apiRequest(`/endpoints/${endpoint.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ latencyThresholdMs: Number(value) })
      })

      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save the limit')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="mon-limit" onSubmit={saveLimit}>
      <label>
        Slow above
        <input
          className="mon-input"
          type="number"
          min={50}
          max={10000}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
        />
        ms
      </label>
      {changed && (
        <button className="mon-secondary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      )}
      {changed && <p className="mon-muted">Applies to new checks.</p>}
      {error && <p className="mon-limit-error" role="alert">{error}</p>}
    </form>
  )
}

function EndpointView({ endpointId }: { endpointId: string }) {
  const navigate = useNavigate()
  const { data, error, reload } = useApi(`endpoint-${endpointId}`, () =>
    loadDetail(endpointId)
  )
  const [running, setRunning] = useState(false)
  const [checkError, setCheckError] = useState('')
  const [showAll, setShowAll] = useState(false)

  async function runCheck() {
    setCheckError('')
    setRunning(true)

    try {
      await apiRequest(`/endpoints/${endpointId}/checks`, { method: 'POST' })
      reload()
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'Unable to run the check')
    } finally {
      setRunning(false)
    }
  }

  if (!data) return <LoadState error={error} onRetry={reload} />

  const { endpoint, checks, siblings } = data
  const { findings } = endpoint
  const passed = findings.filter((finding) => finding.passed)
  const failed = findings.filter((finding) => !finding.passed)
  const visibleChecks = showAll ? checks : checks.slice(0, SHORT_LIST)
  const counts = STATUSES.map((status) => ({
    status,
    count: checks.filter((check) => check.status === status).length
  }))

  return (
    <div className="mon-page">
      <div className="mon-crumbs">
        <Link className="mon-link" to={`/workspaces/${endpoint.workspaceId}`}>
          Back to all endpoints
        </Link>
        <label>
          Endpoint
          <select
            className="mon-input"
            value={endpointId}
            onChange={(e) => navigate(`/endpoints/${e.target.value}`)}
          >
            {siblings.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mon-top">
        <div>
          <div className="mon-title">
            <h1>{endpoint.name}</h1>
            <HealthBadge status={endpoint.lastStatus} />
          </div>
          <div className="mon-url full">{endpoint.method} {endpoint.url}</div>
          <p>{describeLatest(checks[0])}</p>
        </div>
        <button className="refresh-button" onClick={runCheck} disabled={running}>
          <Play size={15} /> {running ? 'Checking...' : 'Run check'}
        </button>
      </div>

      {checkError && <div className="endpoint-error" role="alert">{checkError}</div>}

      <div className="mon-detail">
        <div>
          <section className="mon-card">
            <div className="mon-card-head">
              <div>
                <h2>Response time</h2>
                <p className="mon-muted">Milliseconds, last 20 checks</p>
              </div>
              <SlowLimitForm endpoint={endpoint} onSaved={reload} />
            </div>

            {checks.length === 0 ? (
              <div className="empty-state">
                <h3>No checks yet</h3>
                <p>Run a check to start the graph.</p>
              </div>
            ) : (
              <>
                <ResponseTimeChart
                  checks={[...checks].reverse()}
                  limit={endpoint.latencyThresholdMs}
                />
                <div className="mon-share" aria-hidden="true">
                  {counts.filter(({ count }) => count > 0).map(({ status, count }) => (
                    <span key={status} className={status.toLowerCase()} style={{ flexGrow: count }} />
                  ))}
                </div>
                <div className="mon-legend">
                  {counts.map(({ status, count }) => (
                    <span key={status} className={status.toLowerCase()}>
                      {STATUS_LABEL[status]}: {count}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>

          {checks.length > 0 && (
            <div className="table-card">
              <div className="table-heading">
                <h2>Recent checks</h2>
                {checks.length > SHORT_LIST && (
                  <button className="mon-secondary" onClick={() => setShowAll(!showAll)}>
                    {showAll ? 'Show fewer' : `Show all ${checks.length}`}
                  </button>
                )}
              </div>
              <div className="table-scroll">
                <table className="endpoint-table mon-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Result</th>
                      <th>HTTP code</th>
                      <th>Latency</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleChecks.map((check) => (
                      <tr key={check.id}>
                        <td>{formatTime(check.checkedAt)}</td>
                        <td><HealthBadge status={check.status} /></td>
                        <td>{check.httpCode ?? '—'}</td>
                        <td>{formatMs(check.latencyMs)}</td>
                        <td className="mon-muted">{check.error ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <section className="mon-card">
          <h2>Security checks</h2>
          <p className="mon-muted">
            {findings.length > 0
              ? `${passed.length} of ${findings.length} pass. `
              : 'No results yet. They appear after the first response. '}
            Basic diagnostics, not a security audit.
          </p>
          <ul className="mon-findings">
            {[...failed, ...passed].map((finding) => (
              <SecurityItem key={finding.rule} finding={finding} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

// The key gives each endpoint a fresh page, so nothing carries over when switching
function EndpointDetail() {
  const { endpointId = '' } = useParams()

  return <EndpointView key={endpointId} endpointId={endpointId} />
}

export default EndpointDetail
