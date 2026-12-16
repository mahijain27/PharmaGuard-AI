export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="report-page-header">
      <div>
        {eyebrow && <p className="section-label">{eyebrow}</p>}
        <h1>{title}<span className="headline-period">.</span></h1>
      </div>
      <div className="report-header-aside">
        {description && <p>{description}</p>}
        {children && <div className="header-actions">{children}</div>}
      </div>
    </div>
  )
}
