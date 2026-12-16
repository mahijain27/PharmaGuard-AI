import { Capsule } from '../visuals/MedicineScene'

export default function ScanLoader({ label = 'Analysing sample…' }) {
  return (
    <div className="pending-report" role="status" aria-live="polite">
      <div className="pending-report-top"><span className="section-label">Investigation report</span><span className="section-label">Processing</span></div>
      <div className="scan-art" aria-hidden="true"><Capsule/><div className="medicine-scan-beam"/></div>
      <h2>{label}</h2><p>Waiting for the model inference response.</p>
    </div>
  )
}
