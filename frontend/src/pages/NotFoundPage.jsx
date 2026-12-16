import { Link } from 'react-router-dom'
export default function NotFoundPage() {
  return <div className="site-width missing-page"><span className="section-label">404 / Record not found</span><h1>Page not found<span className="headline-period">.</span></h1><p>This address is not part of the investigation workbench.</p><Link to="/" className="btn-primary">Return to overview ↗</Link></div>
}
