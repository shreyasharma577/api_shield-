import { RefreshCw } from 'lucide-react'

type Props = { error: string; onRetry: () => void }

// Shown in place of a page until its data arrives
function LoadState({ error, onRetry }: Props) {
  if (!error) return <div className="dashboard-message">Loading...</div>

  return (
    <div className="dashboard-error" role="alert">
      <h3>Unable to load this page</h3>
      <p>{error}</p>
      <button onClick={onRetry}>
        <RefreshCw size={16} /> Retry
      </button>
    </div>
  )
}

export default LoadState
