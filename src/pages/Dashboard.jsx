import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { getDashboardSummary } from '../api'

const ADMIN_ROLES = ['PANCHAYAT_ADMIN', 'DISTRICT_ADMIN', 'SUPER_ADMIN']
const REQUEST_STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'MORE_INFO_REQUIRED', 'IN_PROGRESS', 'COMPLETED', 'CLOSED']
const SCAM_RISKS = ['LOW_CONCERN', 'NEEDS_VERIFICATION', 'HIGH_RISK']

function countFor(rows, key, value) {
  return rows?.find(row => row[key] === value)?._count._all || 0
}

export default function Dashboard({ user }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const canViewDashboard = ADMIN_ROLES.includes(user?.role)

  useEffect(() => {
    if (!canViewDashboard) return
    let active = true
    getDashboardSummary()
      .then(data => { if (active) setSummary(data) })
      .catch(requestError => { if (active) setError(requestError.message) })
    return () => { active = false }
  }, [canViewDashboard])

  if (!canViewDashboard) {
    return <section className="page-section container"><div className="auth-required"><h3>Admin access required</h3></div></section>
  }

  return (
    <section className="page-section container">
      <div className="page-heading">
        <span className="kicker">ADMIN SUMMARY</span>
        <h1>Operations dashboard</h1>
        <p>Global backend totals—not a panchayat or district-specific view.</p>
      </div>
      {error && <div className="error-box"><AlertTriangle /> {error}</div>}
      {summary && (
        <div className="scheme-grid">
          <article className="scheme-card"><span className="kicker">PUBLISHED SCHEMES</span><h1>{summary.publishedSchemes}</h1></article>
          {REQUEST_STATUSES.map(status => (
            <article className="scheme-card" key={status}>
              <span className="kicker">HELP REQUESTS</span>
              <h3>{status.replaceAll('_', ' ')}</h3>
              <h1>{countFor(summary.assistanceByStatus, 'status', status)}</h1>
            </article>
          ))}
          {SCAM_RISKS.map(risk => (
            <article className="scheme-card" key={risk}>
              <span className="kicker">SCAM REPORTS</span>
              <h3>{risk.replaceAll('_', ' ')}</h3>
              <h1>{countFor(summary.scamByRisk, 'risk', risk)}</h1>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
