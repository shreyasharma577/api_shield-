import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, ShieldCheck } from 'lucide-react'
import LoadState from '../components/LoadState'
import RunCheckButton from '../components/RunCheckButton'
import SecurityItem from '../components/SecurityItem'
import { useApi } from '../hooks/useApi'
import { loadFromAllWorkspaces } from '../services/workspaces'
import type { Check, Finding } from '../utils/monitoring'
import '../styles/monitoring.css'

type SecurityResult = {
  endpointId: number
  name: string
  passed: number
  total: number
  findings: Finding[]
}

function Security() {
  const { data: results, error, reload } = useApi('security', () =>
    loadFromAllWorkspaces<SecurityResult>('security')
  )
  const [checkError, setCheckError] = useState('')

  function showResult(name: string, check: Check) {
    // Security results come from the response, so no response means no results
    setCheckError(
      check.httpCode === null
        ? `${name} did not respond, so its security could not be checked. ${check.error}.`
        : ''
    )
    reload()
  }

  if (!results) return <LoadState error={error} onRetry={reload} />

  return (
    <div className="mon-page">
      <div className="mon-top">
        <div>
          <h1>Security</h1>
          <p>
            Each health check also looks for 5 basic security settings in the API's
            response. Failed ones are listed first, with how to fix them.
          </p>
        </div>
        <button className="refresh-button" onClick={reload}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {checkError && <div className="endpoint-error" role="alert">{checkError}</div>}

      {results.length === 0 ? (
        <div className="empty-state">
          <ShieldCheck size={30} />
          <h3>No endpoints yet</h3>
          <p>Add an endpoint first, then its security results will show here.</p>
        </div>
      ) : (
        <div className="mon-workspaces">
          {results.map(({ endpointId, name, workspaceName, passed, total, findings }) => (
            <section className="mon-card" key={endpointId}>
              <h2>
                <Link className="mon-link" to={`/endpoints/${endpointId}`}>{name}</Link>
              </h2>
              <p className="mon-muted">
                {workspaceName}
                {total > 0 && `: ${passed} of ${total} passed`}
              </p>

              {total === 0 ? (
                <div className="mon-findings">
                  <p className="mon-muted">
                    No results yet. Run a check to see its security.
                  </p>
                  <p>
                    <RunCheckButton
                      endpointId={endpointId}
                      label="Run check"
                      onDone={(check) => showResult(name, check)}
                      onError={setCheckError}
                    />
                  </p>
                </div>
              ) : (
                <ul className="mon-findings">
                  {[...findings]
                    .sort((a, b) => Number(a.passed) - Number(b.passed))
                    .map((finding) => (
                      <SecurityItem key={finding.rule} finding={finding} />
                    ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

export default Security
