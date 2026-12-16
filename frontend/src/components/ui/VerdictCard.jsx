import ConfidenceBar from './ConfidenceBar'

function formatFeature(value) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return Number.isFinite(value) ? Number(value.toFixed(4)).toString() : '—'
  return value === null || value === undefined ? '—' : String(value)
}

export default function VerdictCard({ result, type = 'batch' }) {
  if (!result) return null
  const isBatch = type === 'batch'
  const flagged = result.prediction === 1
  const risk = result.risk_level || 'UNKNOWN'
  const tone = risk === 'HIGH' ? 'alert' : risk === 'MEDIUM' ? 'caution' : risk === 'LOW' ? 'positive' : 'neutral'
  const score = isBatch ? result.confidence : result.anomaly_score

  return (
    <article className="lab-report" aria-label="Investigation report" aria-live="polite">
      <header className="lab-report-heading"><span className="section-label">Investigation report</span><span className="report-completed">Analysis complete</span></header>
      <div className={`report-outcome ${flagged ? 'flagged' : 'unflagged'}`}>
        <p className="section-label">{isBatch ? 'Batch screening result' : 'Transaction screening result'}</p>
        <h2>{result.label || 'Unknown'}</h2>
        <div className="report-outcome-details"><span>Prediction code <b>{result.prediction ?? '—'}</b></span><span className={`risk-label tone-${tone}`}>{risk} RISK</span></div>
      </div>
      <ConfidenceBar value={score} label={isBatch ? 'Model confidence' : 'Anomaly score'} tone={isBatch ? 'neutral' : tone}/>
      <p className="report-disclaimer">{isBatch ? 'Confidence describes the predicted class, not the risk of counterfeit medicine.' : 'Anomaly score is a normalized model output, not a probability of fraud.'} Model estimates are not independent confirmation.</p>
      {result.engineered_features && <section className="report-features">
        <h3>Computed evidence</h3>
        <div className="report-feature-head"><span>Feature</span><span>Observed value</span></div>
        <dl>{Object.entries(result.engineered_features).map(([k,v])=><div key={k}><dt>{k.replace(/_/g,' ')}</dt><dd>{formatFeature(v)}</dd></div>)}</dl>
      </section>}
      <div className="report-foot"><span>Method: {isBatch ? 'Random Forest' : 'Isolation Forest'}</span><span>Research screening</span></div>
    </article>
  )
}
