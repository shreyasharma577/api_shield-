import { apiRequest } from './api'
import type { Workspace } from '../utils/monitoring'

export async function getWorkspaces(): Promise<Workspace[]> {
  const result = await apiRequest('/workspaces')
  return result.data
}

// Loads one list ("endpoints", "alerts" or "security") from every workspace
// and joins them, adding the workspace name to each item
export async function loadFromAllWorkspaces<T>(list: string) {
  const workspaces = await getWorkspaces()

  const results = await Promise.all(
    workspaces.map(async (workspace) => {
      const result = await apiRequest(`/workspaces/${workspace.id}/${list}`)

      return result.data.map((item: T) => ({
        ...item,
        workspaceName: workspace.name
      })) as (T & { workspaceName: string })[]
    })
  )

  return results.flat()
}
