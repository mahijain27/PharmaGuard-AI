import { Link, useOutletContext } from 'react-router-dom'
import MedicineScene from '../components/visuals/MedicineScene'
import { getHistoryStats } from '../utils/history'

const models = [
  ['random_forest', 'Batch classification', 'Random Forest'],
  ['isolation_forest', 'Distribution anomalies', 'Isolation Forest'],
  ['cnn', 'Packaging imaging', 'CNN · Optional API'],
]

function ModelReadiness() {
  const { status, models: loaded } = useOutletContext()

  return (
    <aside className="readiness" aria-labelledby="readiness-title">
      <h2 id="readiness-title">Model availability</h2>
      <dl>
        {models.map(([key, label, method]) => (
          <div key={key}>
            <dt>{label}<small>{method}</small></dt>
            <dd className={loaded[key] ? 'ready' : ''}>
              <span aria-hidden="true" />
              {status === null ? 'Checking' : loaded[key] ? 'Ready' : 'Unavailable'}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

export default function HomePage() {
  const { total } = getHistoryStats()

  return (
    <div className="shell overview">
      <section className="overview-lead" aria-labelledby="overview-title">
        <div className="editorial">
          <p className="label section-id"><i aria-hidden="true" /> Pharmaceutical intelligence</p>
          <h1 id="overview-title">Examine the<br /><em>evidence.</em></h1>
          <p className="intro">Screen pharmaceutical batches and distribution records for irregularities. Follow each model finding back to the submitted evidence.</p>
          <div className="lead-actions">
            <Link className="action action-primary" to="/verify">Review a batch <span className="arrow" aria-hidden="true" /></Link>
            <Link className="text-link" to="/anomaly">Scan a transaction <span className="arrow" aria-hidden="true" /></Link>
          </div>
          <p className="research-note"><span className="registration-mark" aria-hidden="true" /> Research workspace · Synthetic training data</p>
        </div>
        <MedicineScene />
      </section>
      <section className="overview-index" aria-labelledby="index-title">
        <div className="work-index">
          <h2 id="index-title">Investigation desk</h2>
          <Link className="index-row" to="/verify">
            <div><strong>Batch authenticity</strong><span>Packaging integrity, supplier data and handling conditions.</span></div>
            <span className="arrow index-arrow" aria-hidden="true" />
          </Link>
          <Link className="index-row" to="/anomaly">
            <div><strong>Distribution anomalies</strong><span>Delivery patterns, transaction values and route deviations.</span></div>
            <span className="arrow index-arrow" aria-hidden="true" />
          </Link>
          <Link className="index-row" to="/dashboard">
            <div><strong>Case log</strong><span>{total ? `${total} saved ${total === 1 ? 'check' : 'checks'} on this device.` : 'Review results saved on this device.'}</span></div>
            <span className="arrow index-arrow" aria-hidden="true" />
          </Link>
        </div>
        <ModelReadiness />
      </section>
    </div>
  )
}
