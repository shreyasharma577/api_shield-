
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api'

type User = {
  name: string
  username: string
}

function Settings() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    apiRequest('/auth/me')
      .then((result) => setUser(result.data))
      .catch((err) => setError(err.message || 'Unable to load account'))
      .finally(() => setLoading(false))
  }, [])

  async function logout() {
    try {
      setLoggingOut(true)
      await apiRequest('/auth/logout', { method: 'POST' })
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logout failed')
      setLoggingOut(false)
    }
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Manage your APIShield account and preferences.</p>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <section className="settings-card">
        <div className="settings-card-heading">
          <div>
            <h2>Account Information</h2>
            <p>Your registered account details.</p>
          </div>
          <span className="settings-icon">◉</span>
        </div>

        {loading ? (
          <p>Loading account information...</p>
        ) : user && (
          <div className="settings-info">
            <div>
              <span>Full Name</span>
              <strong>{user.name}</strong>
            </div>
            <div>
              <span>Username</span>
              <strong>{user.username}</strong>
            </div>
          </div>
        )}
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <div>
            <h2>Session Management</h2>
            <p>Manage your current APIShield session.</p>
          </div>
          <span className="settings-icon">⌑</span>
        </div>

        <div className="settings-logout">
          <div>
            <strong>Sign out</strong>
            <p>End your current session on this browser.</p>
          </div>

          <button
            className="settings-logout-button"
            onClick={logout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </section>

      <div className="settings-version">
        APIShield · Account Settings
      </div>
    </div>
  )
}

export default Settings
