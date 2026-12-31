import { formatMs, formatTime, STATUS_LABEL, type Check } from '../utils/monitoring'

const SLOTS = 20

type Props = {
  checks: Check[] // newest first, as the API sends them
  variant?: 'bars' | 'cells'
}

// The last 20 checks, oldest on the left. In "bars", worse results are taller.
function CheckStrip({ checks, variant = 'bars' }: Props) {
  const ordered = checks.slice(0, SLOTS).reverse()
  const failed = ordered.filter((check) => check.status === 'DOWN').length
  const slow = ordered.filter((check) => check.status === 'DEGRADED').length
  const label = ordered.length
    ? `Last ${ordered.length} checks: ${ordered.length - failed - slow} up, ${slow} slow, ${failed} down`
    : 'No checks yet'

  return (
    <div className={`mon-strip ${variant}`} role="img" aria-label={label}>
      {Array.from({ length: SLOTS - ordered.length }, (_, index) => (
        <span key={`empty-${index}`} className="empty" />
      ))}
      {ordered.map((check) => (
        <span
          key={check.id}
          className={check.status.toLowerCase()}
          title={`${formatTime(check.checkedAt)}: ${STATUS_LABEL[check.status]}, ${formatMs(check.latencyMs)}`}
        />
      ))}
    </div>
  )
}

export default CheckStrip
