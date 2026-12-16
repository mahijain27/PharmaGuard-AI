import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useApiStatus } from '../../hooks/useApiStatus'

const LINKS = [
  { to: '/', label: 'Overview', exact: true },
  { to: '/verify', label: 'Batch verification' },
  { to: '/anomaly', label: 'Chain scanner' },
  { to: '/dashboard', label: 'Investigation log' },
]

export function Brand({ compact = false }) {
  return <span className="brand"><span className="brand-mark" aria-hidden="true"><i/><i/><i/><i/></span>{!compact && <span className="brand-name">PharmaGuard<span> AI</span></span>}</span>
}

export default function Navbar() {
  const { status } = useApiStatus()
  const [open, setOpen] = useState(false)
  const label = status === 'ok' ? 'API online' : status === 'degraded' ? 'Partial availability' : status === 'offline' ? 'API offline' : 'Checking API'
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <NavLink to="/" aria-label="PharmaGuard AI overview" onClick={() => setOpen(false)}><Brand /></NavLink>
        <nav className="desktop-nav" aria-label="Main navigation">
          {LINKS.map(({to,label,exact}) => <NavLink key={to} to={to} end={exact} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>{label}</NavLink>)}
        </nav>
        <div className="masthead-right">
          <span className="api-indicator" role="status"><i className={status === 'ok' ? 'on' : status === 'offline' ? 'off' : ''}/>{label}</span>
          <button className="menu-button" type="button" aria-label="Toggle menu" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(v => !v)}>{open ? 'Close' : 'Menu'}<span aria-hidden="true">{open ? '×' : '≡'}</span></button>
        </div>
      </div>
      {open && <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-nav">{LINKS.map(({to,label,exact})=><NavLink key={to} to={to} end={exact} onClick={()=>setOpen(false)} className={({isActive})=>isActive?'nav-item active':'nav-item'}>{label}</NavLink>)}</nav>}
    </header>
  )
}
