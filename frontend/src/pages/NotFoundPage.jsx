import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="shell missing">
      <p className="label section-id"><i aria-hidden="true" /> Error 404</p>
      <h1>Page not found.</h1>
      <p>The address may have changed.</p>
      <Link to="/" className="action action-primary">Back to overview <span className="arrow" aria-hidden="true" /></Link>
    </div>
  )
}
