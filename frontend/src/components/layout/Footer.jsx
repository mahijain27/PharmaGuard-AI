import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <Link to="/" className="footer-brand">PharmaGuard AI</Link>
        <p>Research prototype · Models trained on synthetic data</p>
        <Link to="/dashboard" className="text-link">Case log <span className="arrow" aria-hidden="true" /></Link>
      </div>
    </footer>
  )
}
