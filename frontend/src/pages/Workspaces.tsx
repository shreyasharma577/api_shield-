import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import CheckStrip from '../components/CheckStrip'
import LoadState from '../components/LoadState'
import { useApi } from '../hooks/useApi'
import { apiRequest } from '../services/api'
import {
  describeStatuses,
  plural,
  type EndpointWithChecks,
  type Summary,
  type Workspace
} from '../utils/monitoring'
import '../styles/monitoring.css'

const MAX_ROWS = 6

type WorkspaceCard = Workspace & {
  summary: Summary
  endpoints: EndpointWithChecks[]
}

async function loadWorkspaces(): Promise<WorkspaceCard[]> {
  const result = await apiRequest('/workspaces')

  return Promise.all(
    result.data.map(async (workspace: Workspace) => {
      const [summary, endpoints] = await Promise.all([
        apiRequest(`/workspaces/${workspace.id}/summary`),
        apiRequest(`/workspaces/${workspace.id}/endpoints`)
      ])

      return { ...workspace, summary: summary.data, endpoints: endpoints.data }
    })
  )
}

function Workspaces() {
  const { data: workspaces, error, reload } = useApi('workspaces', loadWorkspaces)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  async function createWorkspace(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      await apiRequest('/workspaces', {
        method: 'POST',
        body: JSON.stringify({ name })
      })

      setName('')
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create workspace')
    } finally {
      setSaving(false)
    }
  }

  if (!workspaces) return <LoadState error={error} onRetry={reload} />

  return (
    <div className="mon-page">
      <div className="mon-top">
        <div>
          <h1>Workspaces</h1>
          <p>
            Each project keeps its own endpoints, checks and alerts. You only see
            workspaces you belong to.
          </p>
        </div>
      </div>

      <div className="mon-workspaces">
        {workspaces.map(({ id, name: title, summary, endpoints }) => (
          <section className="mon-card" key={id}>
            <h2>{title}</h2>
            <p className="mon-muted">
              {plural(summary.totalEndpoints, 'endpoint')}
              {summary.totalEndpoints > 0 && `: ${describeStatuses(summary)}`}
            </p>

            <div className="mon-workspace-grid">
              {endpoints.length === 0 && (
                <p className="mon-muted">Register an endpoint to start monitoring.</p>
              )}
              {endpoints.slice(0, MAX_ROWS).map((endpoint) => (
                <div key={endpoint.id} title={endpoint.name}>
                  <CheckStrip checks={endpoint.recentChecks} variant="cells" />
                </div>
              ))}
              {endpoints.length > MAX_ROWS && (
                <p className="mon-muted">and {endpoints.length - MAX_ROWS} more</p>
              )}
            </div>

            <div className="mon-workspace-foot">
              {summary.successRate === null ? (
                <span className="mon-muted">No checks in 24 hours</span>
              ) : (
                <span className="mon-muted">
                  <strong>{summary.successRate}%</strong> success rate, 24 hours
                </span>
              )}
              <Link className="mon-link" to={`/workspaces/${id}`} aria-label={`Open dashboard for ${title}`}>
                Open dashboard
              </Link>
            </div>
          </section>
        ))}
      </div>

      <form className="mon-new-workspace" onSubmit={createWorkspace}>
        <label htmlFor="workspace-name">New workspace</label>
        {formError && <div className="endpoint-error" role="alert">{formError}</div>}
        <div>
          <input
            id="workspace-name"
            className="mon-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Library app"
            maxLength={100}
            required
          />
          <button className="refresh-button" type="submit" disabled={saving}>
            <Plus size={16} /> {saving ? 'Creating...' : 'Create workspace'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Workspaces
