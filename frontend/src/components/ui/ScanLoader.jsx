import { Capsule } from '../visuals/MedicineScene'

export default function ScanLoader({ label }) {
  return (
    <div className="scan-state" role="status">
      <div className="scan-art" aria-hidden="true"><Capsule /><i /></div>
      <p>{label}</p>
    </div>
  )
}
