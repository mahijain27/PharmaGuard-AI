import { Link } from 'react-router-dom'
import { useApiStatus } from '../hooks/useApiStatus'
import { getHistoryStats } from '../utils/history'
import MedicineScene from '../components/visuals/MedicineScene'

const MODEL_CARDS = [
  {
    name: 'Random Forest',
    task: 'Drug batch classification',
    detail: 'Evaluate supply-chain metadata, packaging integrity, cold-chain conditions and distributor information.',
    to: '/verify',
    cta: 'Verify a batch',
    key: 'random_forest',
    symbol: 'batch',
  },
  {
    name: 'Isolation Forest',
    task: 'Transaction anomaly detection',
    detail: 'Identify unusual distribution patterns across delivery times, order quantities, prices and route deviations.',
    to: '/anomaly',
    cta: 'Scan a transaction',
    key: 'isolation_forest',
    symbol: 'chain',
  },
  {
    name: 'CNN Vision',
    task: 'Packaging image classification',
    detail: 'An experimental image classifier trained on synthetic packaging samples. Available through the optional backend API.',
    key: 'cnn',
    symbol: 'vision',
  },
]

const PIPELINE_STEPS = [
  { label: 'Submit data', detail: 'Enter batch or transaction details.', symbol: 'input' },
  { label: 'Engineer features', detail: 'Calculate trust and logistics indicators.', symbol: 'features' },
  { label: 'ML inference', detail: 'Analyze features with the trained model.', symbol: 'inference' },
  { label: 'Review results', detail: 'Inspect the prediction and computed features.', symbol: 'review' },
]

function Arrow() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>
}

function ModelSymbol({ kind }) {
  return <div className={`model-symbol symbol-${kind}`} aria-hidden="true"><i/><i/><i/><i/></div>
}

function LiveStatus({ loaded, status, label }) {
  const state = status === null ? 'Checking' : loaded ? 'Ready' : 'Unavailable'
  return <span className="live-status"><i className={loaded ? 'ready' : ''} />{label}<span className="live-status-value">{state}</span></span>
}

export default function HomePage() {
  const { status, models } = useApiStatus()
  const stats = getHistoryStats()

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 hero-layout">
          <div className="hero-copy">
            <div className="hero-kicker"><span /> Pharmaceutical intelligence</div>
            <h1>Protect the integrity<br className="hidden lg:block" /> of every <span>medicine.</span></h1>
            <p>AI-powered batch verification and supply-chain anomaly detection. Identify suspicious patterns, understand the evidence, and review results with confidence.</p>
            <div className="hero-actions">
              <Link to="/verify" className="btn-primary hero-primary">Verify a drug batch <Arrow /></Link>
              <Link to="/anomaly" className="btn-ghost hero-secondary">Scan a transaction <Arrow /></Link>
            </div>
            <div className="hero-note">Research prototype · Models trained on synthetic data</div>
          </div>
          <MedicineScene />
        </div>
      </section>

      <section className="system-strip" aria-label="Backend model availability">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 system-layout">
          <div className="system-title"><i className={status === 'ok' ? 'ready' : ''}/><strong>System status</strong><span>{status === 'ok' ? 'API online' : status === 'offline' ? 'API unreachable' : status === 'degraded' ? 'Degraded' : 'Checking…'}</span></div>
          <LiveStatus loaded={models.random_forest} status={status} label="Random Forest" />
          <LiveStatus loaded={models.isolation_forest} status={status} label="Isolation Forest" />
          <LiveStatus loaded={models.cnn} status={status} label="CNN Vision" />
        </div>
      </section>

      {stats.total > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          <div className="activity-strip card">
            <div><p className="text-sm text-slate-400">Saved checks on this device</p><p className="font-display text-2xl text-slate-100 font-semibold">{stats.total} total</p></div>
            <div className="activity-count"><strong>{stats.batchTotal}</strong><span>Batches</span></div>
            <div className="activity-count"><strong>{stats.transactionTotal}</strong><span>Transactions</span></div>
            <div className="activity-count"><strong className="text-rose-400">{stats.counterfeits}</strong><span>Flagged batches</span></div>
            <div className="activity-count"><strong className="text-amber-400">{stats.anomalies}</strong><span>Anomalies</span></div>
            <Link to="/dashboard" className="model-link">View dashboard <Arrow /></Link>
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 content-section">
        <div className="section-heading">
          <h2>Detection capabilities</h2>
          <p>Three specialized models for pharmaceutical risk screening.</p>
        </div>
        <div className="model-grid">
          {MODEL_CARDS.map(m => (
            <article key={m.name} className="card model-card">
              <div className="model-top"><ModelSymbol kind={m.symbol}/><span className="model-state"><i className={models[m.key] ? 'ready' : ''}/>{status === null ? 'Checking' : models[m.key] ? 'Model loaded' : m.key === 'cnn' ? 'Optional model' : 'Unavailable'}</span></div>
              <h3>{m.task}</h3>
              <span className="model-name">{m.name}</span>
              <p>{m.detail}</p>
              {m.to ? <Link to={m.to} className="model-link">{m.cta} <Arrow /></Link> : <span className="model-note">API only · Experimental</span>}
            </article>
          ))}
        </div>
      </section>

      <section className="pipeline-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 content-section">
          <div className="section-heading"><h2>How a check works</h2><p>From the submitted record to a reviewable prediction.</p></div>
          <div className="pipeline-grid">
            {PIPELINE_STEPS.map((step, i) => (
              <article key={step.label} className="pipeline-card">
                <div className="pipeline-mark"><ModelSymbol kind={step.symbol}/>{i < PIPELINE_STEPS.length - 1 && <div className="pipeline-connector"/>}</div>
                <h3>{step.label}</h3><p>{step.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
