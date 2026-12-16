export default function ErrorAlert({ message, onDismiss }) {
  return (
    <div className="report-error" role="alert">
      <div><span className="section-label">Analysis interrupted</span><p>{message}</p></div>
      {onDismiss && <button className="text-button" type="button" onClick={onDismiss} aria-label="Dismiss error">×</button>}
    </div>
  )
}
