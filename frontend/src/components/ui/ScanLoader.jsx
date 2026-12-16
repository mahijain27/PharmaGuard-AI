import { Capsule } from '../visuals/MedicineScene'

export default function ScanLoader({ label = 'Analysing sample…' }) {
  return (
    <div className="flex flex-col items-center gap-6 py-12 animate-fade-in" role="status" aria-live="polite">
      <div className="scan-art" aria-hidden="true">
        <Capsule />
        <div className="medicine-scan-beam" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-teal-400">{label}</p>
        <p className="text-xs text-slate-500 mt-1">Running ML inference</p>
      </div>
    </div>
  )
}
