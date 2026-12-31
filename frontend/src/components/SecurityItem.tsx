import { CheckCircle2, XCircle } from 'lucide-react'
import type { Finding } from '../utils/monitoring'

// What each backend security rule means, when it passes and when it fails
const RULES: Record<string, { pass: [string, string]; fail: [string, string] }> = {
  HTTPS: {
    pass: ['HTTPS', 'Traffic is encrypted.'],
    fail: ['HTTPS missing', 'Traffic can be read on the way.']
  },
  STRICT_TRANSPORT_SECURITY: {
    pass: ['Strict-Transport-Security', 'Browsers will always use HTTPS.'],
    fail: ['Strict-Transport-Security missing', 'Browsers may still use plain HTTP.']
  },
  X_CONTENT_TYPE_OPTIONS: {
    pass: ['X-Content-Type-Options', 'Browsers will not guess the content type.'],
    fail: ['X-Content-Type-Options missing', 'Browsers may guess the content type.']
  },
  X_POWERED_BY: {
    pass: ['X-Powered-By hidden', 'The framework is not revealed.'],
    fail: ['X-Powered-By exposed', 'The response reveals the framework.']
  },
  SERVER_VERSION: {
    pass: ['Server version hidden', 'No version number is revealed.'],
    fail: ['Server version exposed', 'The Server header reveals a version number.']
  }
}

function SecurityItem({ finding }: { finding: Finding }) {
  const rule = RULES[finding.rule]
  const [title, detail] = rule?.[finding.passed ? 'pass' : 'fail'] ?? [finding.rule, '']
  const Icon = finding.passed ? CheckCircle2 : XCircle

  return (
    <li className={finding.passed ? 'passed' : 'failed'}>
      <Icon size={18} role="img" aria-label={finding.passed ? 'Passed' : 'Failed'} />
      <div>
        <strong>{title}</strong>
        <p className="mon-muted">{detail}</p>
        {!finding.passed && (
          <p className="mon-fix">
            <strong>{finding.severity} severity.</strong> {finding.fix}
          </p>
        )}
      </div>
    </li>
  )
}

export default SecurityItem
