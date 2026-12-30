
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

type Finding = {
  rule: string
  passed: boolean
  severity: string
  fix: string
}

type SecurityResult = {
  endpointId: number
  name: string
  passed: number
  total: number
  findings: Finding[]
}

function Security() {
  const [results, setResults] = useState<SecurityResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadSecurity() {
    try {
      setLoading(true)
      setError('')

      const me = await apiRequest('/auth/me')
      const result = await apiRequest(
        `/workspaces/${me.data.workspaceId}/security`
      )

      setResults(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load security data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSecurity()
  }, [])

  return (
    <div className="overview">
      <div className="overview-top">
        <div>
          <h1>Security</h1>
          <p>Review security findings across your endpoints.</p>
        </div>
        <button className="refresh-button" onClick={loadSecurity}>Refresh</button>
      </div>

      {error && <p className="endpoint-error">{error}</p>}

      {loading ? <p>Loading security findings...</p> : results.length === 0 ? (
        <div className="empty-state">
          <h3>No security data available</h3>
          <p>Register an endpoint and run a health check to generate security findings.</p>
        </div>
      ) : results.map((endpoint) => (
        <div className="table-card" key={endpoint.endpointId}>
          <div className="table-heading">
            <div>
              <h2>{endpoint.name}</h2>
              <p>{endpoint.passed} of {endpoint.total} checks passed</p>
            </div>
          </div>

          {endpoint.findings.length === 0 ? (
            <p>No findings recorded yet. Run a health check first.</p>
          ) : (
            <div className="table-scroll">
              <table className="endpoint-table">
                <thead>
                  <tr>
                    <th>Security Check</th>
                    <th>Result</th>
                    <th>Severity</th>
                    <th>Recommendation</th>
                  </tr>
                </thead>
                <tbody>
                  {endpoint.findings.map((finding, index) => (
                    <tr key={`${finding.rule}-${index}`}>
                      <td>{finding.rule}</td>
                      <td>{finding.passed ? 'Passed' : 'Failed'}</td>
                      <td>{finding.severity}</td>
                      <td>{finding.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default Security
