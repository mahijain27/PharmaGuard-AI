export default function ErrorAlert({ message, onDismiss }) {
  return (
    <div className="error-alert" role="alert">
      <div><strong>Request failed</strong><p>{message}</p></div>
      {onDismiss && <button type="button" className="text-link" onClick={onDismiss}>Dismiss</button>}
    </div>
  )
}
