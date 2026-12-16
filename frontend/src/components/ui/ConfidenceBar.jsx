export default function ConfidenceBar({ value, label, tone = 'neutral' }) {
  const number = Number(value)
  const valid = value !== null && value !== undefined && Number.isFinite(number)
  const pct = valid ? Math.min(100, Math.max(0, number*100)) : 0
  return (
    <div className="confidence-measure">
      <div className="measure-heading"><span className="section-label">{label}</span><strong>{valid ? `${pct.toFixed(1)}%` : '—'}</strong></div>
      <div className={`measure-track tone-${tone}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={valid ? `${pct.toFixed(1)} percent` : 'Unavailable'}><div style={{width:`${pct}%`}}/></div>
      <div className="measure-scale" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
    </div>
  )
}
