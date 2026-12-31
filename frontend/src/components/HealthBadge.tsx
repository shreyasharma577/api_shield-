import { AlertTriangle, CheckCircle2, CircleDashed, XCircle } from 'lucide-react'
import { STATUS_LABEL, type Status } from '../utils/monitoring'

const ICONS = { UP: CheckCircle2, DEGRADED: AlertTriangle, DOWN: XCircle }

function HealthBadge({ status }: { status: Status | null }) {
  const Icon = status ? ICONS[status] : CircleDashed

  return (
    <span className={`mon-badge ${status ? status.toLowerCase() : 'pending'}`}>
      <Icon size={16} aria-hidden="true" />
      {status ? STATUS_LABEL[status] : 'Not checked'}
    </span>
  )
}

export default HealthBadge
