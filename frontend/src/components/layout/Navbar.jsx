import { NavLink } from 'react-router-dom'

const routes = [
  ['/', 'Overview'],
  ['/verify', 'Batch review'],
  ['/anomaly', 'Distribution'],
  ['/dashboard', 'Case log'],
]

export default function Navbar({ status }) {
  const statusText = { ok: 'API online', offline: 'API offline', degraded: 'API degraded' }[status] ?? 'Connecting'

  return (
    <header className="masthead">
      <div className="shell masthead-inner">
        <NavLink to="/" className="brand" aria-label="PharmaGuard AI home">
          <span className="brand-mark" aria-hidden="true"><i /></span>
          <span>PharmaGuard<span className="brand-ai">AI</span></span>
        </NavLink>
        <nav className="nav-rail" aria-label="Primary">
          {routes.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        </nav>
        <span className="api-status" data-status={status ?? 'pending'} role="status"><i aria-hidden="true" />{statusText}</span>
      </div>
    </header>
  )
}
