
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Server,
  ShieldCheck,
  Bell,
  History,
  Settings,
  Shield,
  Activity,
  Layers
} from 'lucide-react'

const navigation = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Endpoints', path: '/endpoints', icon: Server },
  { name: 'Security', path: '/security', icon: ShieldCheck },
  { name: 'Alerts', path: '/alerts', icon: Bell },
  { name: 'Check History', path: '/history', icon: History },
  { name: 'Workspaces', path: '/workspaces', icon: Layers },
  { name: 'Settings', path: '/settings', icon: Settings }
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Shield size={23} />
        </div>
        <div>
          <h2>APIShield</h2>
          <span>API MONITORING</span>
        </div>
      </div>

      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace">
        <Activity size={17} />
        <span>My workspace</span>
      </div>

      <div className="nav-label">MENU</div>

      <nav className="navigation">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="system-status">
          <span className="status-dot"></span>
          API Monitoring
          <span className="online-text">Manual</span>
        </div>
        <div className="sidebar-version">APIShield v1.0</div>
      </div>
    </aside>
  )
}

export default Sidebar
