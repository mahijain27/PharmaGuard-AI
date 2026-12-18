import { formatScore, formatTimestamp } from '../../utils/format'

const featureLabels = {
  trust_score: 'Trust score',
  cold_chain_ok: 'Cold chain within range',
  price_suspicious: 'Unusual price deviation',
  supplier_risk: 'Supplier risk flag',
  seal_barcode_combo: 'Seal and barcode checks',
  delivery_efficiency: 'Delivery efficiency',
  cost_per_unit: 'Cost per unit',
  risk_score: 'Logistics risk score',
}
const flags = new Set(['cold_chain_ok', 'price_suspicious', 'supplier_risk', 'seal_barcode_combo'])

function formatFeature(key, value) {
  if (flags.has(key) || typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return value.toLocaleString('en', { maximumFractionDigits: 4 })
  return String(value)
}

export default function VerdictCard({ result, type, timestamp }) {
  const isBatch = type === 'batch'
  const score = isBatch ? result.confidence : result.anomaly_score
  const scoreLabel = isBatch ? 'Model confidence' : 'Anomaly score'
  const reportTitle = isBatch ? 'Batch investigation report' : 'Distribution investigation report'

  return (
    <article className="report" aria-labelledby="report-title">
      <div className="report-meta">
        <h2 id="report-title">{reportTitle}</h2>
        <time dateTime={timestamp}>{formatTimestamp(timestamp)}</time>
      </div>
      <div className="report-finding" data-flagged={result.prediction === 1}>
        <div>
          <span className="label">Model finding</span>
          <p className="finding" role="status">{result.label}</p>
        </div>
        <span className="risk-label" data-risk={result.risk_level}>{result.risk_level} risk</span>
      </div>
      <div className="report-measure">
        <div className="report-measure-header"><span>{scoreLabel}</span><strong>{formatScore(score)}</strong></div>
        {Number.isFinite(score) && <meter value={score} min="0" max="1" aria-label={scoreLabel} />}
        <p>{isBatch ? 'Confidence in the predicted class.' : 'A relative measure of how unusual the transaction is.'}</p>
      </div>
      <div className="report-evidence">
        <h3>Computed evidence</h3>
        <dl>
          {Object.entries(result.engineered_features ?? {}).map(([key, value]) => (
            <div key={key}><dt>{featureLabels[key] ?? key.replaceAll('_', ' ')}</dt><dd>{formatFeature(key, value)}</dd></div>
          ))}
          <div><dt>Prediction code</dt><dd>{result.prediction}</dd></div>
        </dl>
      </div>
      <footer className="report-foot">Synthetic-data screening result. Confirm findings with independent evidence.</footer>
    </article>
  )
}
