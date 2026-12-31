
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Overview from './pages/Overview'
import Endpoints from './pages/Endpoints'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Security from './pages/Security'
import Alerts from './pages/Alerts'
import History from './pages/History'
import Settings from './pages/Settings'
import Workspaces from './pages/Workspaces'
import WorkspaceDashboard from './pages/WorkspaceDashboard'
import RegisterEndpoint from './pages/RegisterEndpoint'
import EndpointDetail from './pages/EndpointDetail'
import { apiRequest } from './services/api'
import './index.css'

function ProtectedLayout() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    apiRequest('/auth/me')
      .then(() => setAuthenticated(true))
      .catch(() => setAuthenticated(false))
  }, [])

  if (authenticated === null) {
    return <p>Checking your session...</p>
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/endpoints" element={<Endpoints />} />
            <Route path="/security" element={<Security />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/workspaces" element={<Workspaces />} />
            <Route path="/workspaces/:workspaceId" element={<WorkspaceDashboard />} />
            <Route path="/workspaces/:workspaceId/register" element={<RegisterEndpoint />} />
            <Route path="/endpoints/:endpointId" element={<EndpointDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
