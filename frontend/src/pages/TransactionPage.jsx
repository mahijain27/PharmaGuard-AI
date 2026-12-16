import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import InvestigationWorkspace from '../components/ui/InvestigationWorkspace'
import { predictTransaction } from '../services/api'
import { addToHistory } from '../utils/history'

const DEFAULTS = {
  order_quantity: 480.0,
  delivery_time_hours: 22.5,
  invoice_amount_usd: 9800.0,
  return_rate_pct: 1.8,
  complaint_count: 1,
  route_deviation_km: 4.2,
  customs_clearance_days: 1.9,
  storage_temp_avg: 5.1,
}

const SAMPLES = {
  normal: { ...DEFAULTS },
  anomaly: {
    order_quantity: 50000.0,
    delivery_time_hours: 0.1,
    invoice_amount_usd: 1.0,
    return_rate_pct: 95.0,
    complaint_count: 100,
    route_deviation_km: 5000.0,
    customs_clearance_days: 0.0,
    storage_temp_avg: 45.0,
  },
}

const FIELDS = [
  { name: 'order_quantity', label: 'Order quantity (units)', type: 'number', step: '1', min: 0, hint: 'Synthetic-data example: ~500 units' },
  { name: 'delivery_time_hours', label: 'Delivery time (hours)', type: 'number', step: '0.1', min: 0, hint: 'Synthetic-data example: ~24 hours' },
  { name: 'invoice_amount_usd', label: 'Invoice amount (USD)', type: 'number', step: '1', min: 0, hint: 'Synthetic-data example: ~$10,000' },
  { name: 'return_rate_pct', label: 'Return rate (%)', type: 'number', step: '0.1', min: 0, max: 100, hint: 'Synthetic-data example: ~2%' },
  { name: 'complaint_count', label: 'Complaint count', type: 'number', min: 0, hint: 'Synthetic-data example: ~1' },
  { name: 'route_deviation_km', label: 'Route deviation (km)', type: 'number', step: '0.1', min: 0, hint: 'Synthetic-data example: ~5 km' },
  { name: 'customs_clearance_days', label: 'Customs clearance (days)', type: 'number', step: '0.1', min: 0, hint: 'Synthetic-data example: ~2 days' },
  { name: 'storage_temp_avg', label: 'Avg storage temp (°C)', type: 'number', step: '0.1', min: -30, max: 60, hint: 'Synthetic-data example: ~5°C' },
]

export default function TransactionPage() {
  const [form, setForm] = useState(DEFAULTS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value === '' ? '' : Number(value) }))
  }

  function loadSample(key) {
    setForm(SAMPLES[key])
    setResult(null)
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const payload = {}
      for (const f of FIELDS) {
        payload[f.name] = Number(form[f.name])
      }
      const data = await predictTransaction(payload)
      setResult(data)
      addToHistory({ type: 'transaction', input: payload, result: data })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="site-width investigation-page">
      <PageHeader eyebrow="Distribution screening / Isolation Forest" title="Chain scanner" description="Examine a distribution record. Review the anomaly result, normalized score and computed features.">
        <button type="button" disabled={loading} onClick={() => loadSample('normal')} className="btn-ghost">Load normal sample</button><button type="button" disabled={loading} onClick={() => loadSample('anomaly')} className="btn-ghost">Load anomaly sample</button>
      </PageHeader>
      <InvestigationWorkspace type="transaction" groups={[{"title": "Order & financial record", "names": ["order_quantity", "invoice_amount_usd", "return_rate_pct", "complaint_count"]}, {"title": "Delivery & storage", "names": ["delivery_time_hours", "route_deviation_km", "customs_clearance_days", "storage_temp_avg"]}]} fields={FIELDS} form={form}
        handleChange={handleChange} handleSubmit={handleSubmit} result={result} loading={loading}
        error={error} onDismiss={() => setError(null)} />
    </div>
  )
}
