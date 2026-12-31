import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Activity, ChevronDown } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { apiRequest } from '../services/api'
import type { Workspace } from '../utils/monitoring'

async function loadWorkspaces(): Promise<Workspace[]> {
  const result = await apiRequest('/workspaces')
  return result.data
}

// Mounted only while the menu is open, so the list is fresh on every open
function WorkspaceList({ onSelect }: { onSelect: () => void }) {
  const { data: workspaces, error } = useApi('workspace-menu', loadWorkspaces)

  if (error) return <p>{error}</p>
  if (!workspaces) return <p>Loading...</p>
  if (workspaces.length === 0) return <p>No workspace made till now</p>

  return workspaces.map((workspace) => (
    <NavLink key={workspace.id} to={`/workspaces/${workspace.id}`} onClick={onSelect}>
      {workspace.name}
    </NavLink>
  ))
}

function WorkspaceMenu() {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function closeOutside(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }

    function closeOnEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)

    return () => {
      document.removeEventListener('mousedown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="workspace-menu" ref={menuRef}>
      <button
        type="button"
        className="workspace"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Activity size={17} />
        <span>My workspace</span>
        <ChevronDown size={15} className="workspace-arrow" />
      </button>

      {open && (
        <div className="workspace-list">
          <WorkspaceList onSelect={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}

export default WorkspaceMenu
