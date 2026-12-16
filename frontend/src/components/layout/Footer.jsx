import { NavLink } from 'react-router-dom'
import { Brand } from './Navbar'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-width footer-inner">
        <div><Brand/><p>Pharmaceutical screening · Research use only</p></div>
        <nav aria-label="Footer navigation">
          <NavLink to="/">Overview</NavLink>
          <NavLink to="/verify">Batch verification</NavLink>
          <NavLink to="/anomaly">Chain scanner</NavLink>
          <NavLink to="/dashboard">Investigation log</NavLink>
        </nav>
      </div>
    </footer>
  )
}
