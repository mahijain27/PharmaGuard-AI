import { Link } from 'react-router-dom'
import { useApiStatus } from '../hooks/useApiStatus'
import { getHistoryStats } from '../utils/history'
import MedicineScene from '../components/visuals/MedicineScene'

const MODELS = [
  { key: 'random_forest', name: 'Random Forest', task: 'Batch classification', inputs: 'Supply-chain and packaging metadata', target: '/verify' },
  { key: 'isolation_forest', name: 'Isolation Forest', task: 'Transaction anomaly detection', inputs: 'Distribution records', target: '/anomaly' },
  { key: 'cnn', name: 'CNN Vision', task: 'Packaging image classification', inputs: 'Optional experimental API' },
]

function Arrow() { return <span aria-hidden="true" className="action-arrow">↗</span> }

export default function HomePage() {
  const { status, models } = useApiStatus()
  const stats = getHistoryStats()
  return (
    <div className="site-width home-page">
      <section className="overview-composition">
        <div className="overview-copy">
          <div className="desk-heading">
            <span className="section-label">Pharmaceutical intelligence</span>
            <h1>Investigation<span> desk<span className="headline-period">.</span></span></h1>
            <p>Screen drug batches and distribution transactions for suspicious patterns. Review the evidence behind each model result.</p>
          </div>
          <div className="investigation-actions">
            <Link to="/verify" className="investigation-action action-primary">
              <div><span className="action-label">Batch examination</span><strong>Verify a drug batch</strong></div>
              <Arrow/>
            </Link>
            <Link to="/anomaly" className="investigation-action">
              <div><span className="action-label">Distribution screening</span><strong>Scan a transaction</strong></div>
              <Arrow/>
            </Link>
            <Link to="/dashboard" className="investigation-action archive-action">
              <div><span className="action-label">Local investigation log</span><strong>{stats.total} saved {stats.total === 1 ? 'check' : 'checks'}</strong></div>
              <Arrow/>
            </Link>
          </div>
          <p className="research-note">Research prototype. The specimen viewer is illustrative; predictions are not independent verification of medicine authenticity.</p>
        </div>
        <MedicineScene/>
      </section>

      <section className="engine-section" aria-label="Analysis engines">
        <div className="engine-intro"><div><span className="section-label">System inventory</span><h2>Analysis engines</h2></div><p>Model availability is reported by the connected API.</p></div>
        <div className="engine-list">
          {MODELS.map(model=>{
            const loaded=models[model.key]
            const label=status === null ? 'Checking' : loaded ? 'Loaded' : model.key === 'cnn' ? 'Optional / unavailable' : 'Unavailable'
            return <div className="engine-row" key={model.key}>
              <span className="engine-name">{model.name}</span>
              <div className="engine-task"><strong>{model.task}</strong><span>{model.inputs}</span></div>
              <span className="engine-status"><i className={loaded?'on':''}/>{label}</span>
              {model.target ? <Link to={model.target} className="engine-link" aria-label={`Open ${model.task}`}>Inspect <Arrow/></Link> : <span className="engine-link engine-disabled">API only</span>}
            </div>
          })}
        </div>
      </section>
      <section className="procedure-section">
        <div><span className="section-label">Investigation procedure</span><h2>From record to report.</h2></div>
        <ol className="procedure-list">
          <li><strong>Submit</strong><span>Enter a batch or transaction record.</span></li>
          <li><strong>Process</strong><span>Derive trust and logistics features.</span></li>
          <li><strong>Analyze</strong><span>Run the relevant trained ML model.</span></li>
          <li><strong>Review</strong><span>Inspect the model prediction and computed evidence.</span></li>
        </ol>
      </section>
    </div>
  )
}
