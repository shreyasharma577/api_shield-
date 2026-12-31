import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, RefreshCw } from 'lucide-react'
import HealthBadge from '../components/HealthBadge'
import LoadState from '../components/LoadState'
import RunCheckButton from '../components/RunCheckButton'
import { useApi } from '../hooks/useApi'
import { loadFromAllWorkspaces } from '../services/workspaces'
import { formatTime, timeAgo, type Check, type Status } from '../utils/monitoring'
import '../styles/monitoring.css'

type Alert = {
  id: number
  endpointId: number
  endpointName: string
  workspaceName: string
  status: Status
  reason: string
  startedAt: string
  resolvedAt: string | null
}

type TableProps = {
  alerts: Alert[]
  open: boolean
  onChecked: (alert: Alert, check: Check) => void
  onError: (message: string) => void
}

function AlertTable({ alerts, open, onChecked, onError }: TableProps) {
  return (
    <div className="table-scroll">
      <table className="endpoint-table mon-table">
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Workspace</th>
            <th>Problem</th>
            <th>Reason</th>
            <th>Started</th>
            <th>{open ? 'Action' : 'Resolved'}</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id}>
              <td>
                <Link className="mon-link" to={`/endpoints/${alert.endpointId}`}>
                  {alert.endpointName}
                </Link>
              </td>
              <td>{alert.workspaceName}</td>
              <td><HealthBadge status={alert.status} /></td>
              <td>{alert.reason}</td>
              <td>{open ? timeAgo(alert.startedAt) : formatTime(alert.startedAt)}</td>
              <td>
                {alert.resolvedAt ? (
                  formatTime(alert.resolvedAt)
                ) : (
                  <RunCheckButton
                    endpointId={alert.endpointId}
                    label="Check again"
                    onDone={(check) => onChecked(alert, check)}
                    onError={onError}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function describeCheck(name: string, check: Check) {
  if (check.status === 'UP') return `${name} is working again, so its alert is resolved.`

  const problem = check.status === 'DOWN' ? 'down' : 'slow'
  return `${name} is ${problem}. ${check.error}.`
}

function Alerts() {
  const { data, error, reload } = useApi('alerts', () =>
    loadFromAllWorkspaces<Alert>('alerts')
  )
  const [message, setMessage] = useState('')
  const [checkError, setCheckError] = useState('')

  function showResult(alert: Alert, check: Check) {
    setCheckError('')
    setMessage(describeCheck(alert.endpointName, check))
    reload()
  }

  function showError(text: string) {
    setMessage('')
    setCheckError(text)
  }

  if (!data) return <LoadState error={error} onRetry={reload} />

  const alerts = [...data].sort((a, b) => b.id - a.id) // newest first
  const open = alerts.filter((alert) => !alert.resolvedAt)
  const resolved = alerts.filter((alert) => alert.resolvedAt)

  return (
    <div className="mon-page">
      <div className="mon-top">
        <div>
          <h1>Alerts</h1>
          <p>
            An alert opens when a check finds an API down or slow. It resolves by
            itself when a later check passes.
          </p>
        </div>
        <button className="refresh-button" onClick={reload}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {checkError && <div className="endpoint-error" role="alert">{checkError}</div>}
      {message && <div className="endpoint-message" role="status">{message}</div>}

      <div className="table-card">
        <div className="table-heading">
          <h2>Needs attention</h2>
          <span>{open.length} open</span>
        </div>
        {open.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2 size={30} />
            <h3>No open alerts</h3>
            <p>If a check finds a problem, it will show here.</p>
          </div>
        ) : (
          <AlertTable alerts={open} open onChecked={showResult} onError={showError} />
        )}
      </div>

      {resolved.length > 0 && (
        <div className="table-card">
          <div className="table-heading">
            <h2>Past alerts</h2>
            <span>{resolved.length} resolved</span>
          </div>
          <AlertTable alerts={resolved} open={false} onChecked={showResult} onError={showError} />
        </div>
      )}
    </div>
  )
}

export default Alerts
