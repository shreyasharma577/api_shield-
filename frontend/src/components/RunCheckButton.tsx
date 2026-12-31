import { useState } from 'react'
import { apiRequest } from '../services/api'
import type { Check } from '../utils/monitoring'

type Props = {
  endpointId: number
  label: string
  onDone: (check: Check) => void
  onError: (message: string) => void
}

function RunCheckButton({ endpointId, label, onDone, onError }: Props) {
  const [running, setRunning] = useState(false)

  async function runCheck() {
    setRunning(true)

    try {
      const result = await apiRequest(`/endpoints/${endpointId}/checks`, { method: 'POST' })
      onDone(result.data)
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to run the check')
    } finally {
      setRunning(false)
    }
  }

  return (
    <button className="mon-secondary" onClick={runCheck} disabled={running}>
      {running ? 'Checking...' : label}
    </button>
  )
}

export default RunCheckButton
