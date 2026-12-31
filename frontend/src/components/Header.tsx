
import { Bell, Search, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function Header() {
  const navigate = useNavigate()

  return (
    <header className="header">
      <div>
        <h2>API Monitoring</h2>
        <p>Monitor, analyze and secure your APIs.</p>
      </div>

      <div className="header-actions">
        <button
          className="icon-button"
          title="Search endpoints"
          onClick={() => navigate('/endpoints')}
        >
          <Search size={19} />
        </button>

        <button
          className="icon-button"
          title="View notifications"
          onClick={() => navigate('/alerts')}
        >
          <Bell size={19} />
        </button>

        <button
          className="avatar"
          title="Account settings"
          onClick={() => navigate('/settings')}
        >
          <User size={19} />
        </button>
      </div>
    </header>
  )
}

export default Header

