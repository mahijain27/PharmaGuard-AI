import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import InvestigationWorkspace from '../components/ui/InvestigationWorkspace'
import { predictBatch } from '../services/api'
import { addToHistory } from '../utils/history'

const DEFAULTS = {
  supplier_id: 5,
  temperature_log: 4.8,
  humidity_log: 44.5,
  shipment_duration_days: 3,
  barcode_checksum_valid: 1,
  packaging_seal_intact: 1,
  expiry_date_format_valid: 1,
  label_language_count: 3,
  distributor_verified: 1,
  price_deviation_pct: -2.5,
  reorder_frequency: 28,
  lot_number_format_valid: 1,
  regulatory_approval_code: 4521,
}

const SAMPLES = {
  genuine: { ...DEFAULTS },
  counterfeit: {
    supplier_id: 99,
    temperature_log: 18.0,
    humidity_log: 80.0,
    shipment_duration_days: 45,
    barcode_checksum_valid: 0,
    packaging_seal_intact: 0,
    expiry_date_format_valid: 0,
    label_language_count: 1,
    distributor_verified: 0,
    price_deviation_pct: -65.0,
    reorder_frequency: 2,
    lot_number_format_valid: 0,
    regulatory_approval_code: 42,
  },
}

const BINARY_OPTS = [
  { value: 1, text: 'Yes (1)' },
  { value: 0, text: 'No (0)' },
]

const FIELDS = [
  { name: 'supplier_id', label: 'Supplier ID', type: 'number', min: 1, max: 500, hint: 'Numeric supplier identifier' },
  { name: 'temperature_log', label: 'Temperature log (°C)', type: 'number', step: '0.1', min: -20, max: 50, hint: 'Synthetic-data example: ~5°C' },
  { name: 'humidity_log', label: 'Humidity log (%)', type: 'number', step: '0.1', min: 0, max: 100, hint: 'Synthetic-data example: 30–60%' },
  { name: 'shipment_duration_days', label: 'Shipment duration (days)', type: 'number', min: 1, max: 180 },
  { name: 'barcode_checksum_valid', label: 'Barcode checksum valid', options: BINARY_OPTS },
  { name: 'packaging_seal_intact', label: 'Packaging seal intact', options: BINARY_OPTS },
  { name: 'expiry_date_format_valid', label: 'Expiry date format valid', options: BINARY_OPTS },
  { name: 'label_language_count', label: 'Label language count', type: 'number', min: 1, max: 10 },
  { name: 'distributor_verified', label: 'Distributor verified', options: BINARY_OPTS },
  { name: 'price_deviation_pct', label: 'Price deviation (%)', type: 'number', step: '0.1', min: -100, max: 100, hint: 'Negative = cheaper than market' },
  { name: 'reorder_frequency', label: 'Reorder frequency', type: 'number', min: 1, max: 200 },
  { name: 'lot_number_format_valid', label: 'Lot number format valid', options: BINARY_OPTS },
  { name: 'regulatory_approval_code', label: 'Regulatory approval code', type: 'number', min: 1, max: 9999, hint: 'Enter the printed code (1–9999)' },
]

export default function BatchPage() {
  const [form, setForm] = useState(DEFAULTS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    const { name, value } = e.target
    const numericFields = new Set(FIELDS.filter(f => !f.options).map(f => f.name))
    const optionFields = new Set(FIELDS.filter(f => f.options).map(f => f.name))

    let parsed = value
    if (numericFields.has(name) || optionFields.has(name)) {
      parsed = value === '' ? '' : Number(value)
    }
    setForm((prev) => ({ ...prev, [name]: parsed }))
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
      const data = await predictBatch(payload)
      setResult(data)
      addToHistory({ type: 'batch', input: payload, result: data })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="site-width investigation-page">
      <PageHeader eyebrow="Batch examination / Random Forest" title="Batch verification" description="Submit supply-chain and packaging metadata. Review the classification, confidence, risk and computed features.">
        <button type="button" disabled={loading} onClick={() => loadSample('genuine')} className="btn-ghost">Load genuine sample</button><button type="button" disabled={loading} onClick={() => loadSample('counterfeit')} className="btn-ghost">Load suspicious sample</button>
      </PageHeader>
      <InvestigationWorkspace type="batch" groups={[{"title": "Provenance & identity", "names": ["supplier_id", "distributor_verified", "regulatory_approval_code", "lot_number_format_valid"]}, {"title": "Packaging evidence", "names": ["barcode_checksum_valid", "packaging_seal_intact", "expiry_date_format_valid", "label_language_count"]}, {"title": "Transport & commercial data", "names": ["temperature_log", "humidity_log", "shipment_duration_days", "price_deviation_pct", "reorder_frequency"]}]} fields={FIELDS} form={form}
        handleChange={handleChange} handleSubmit={handleSubmit} result={result} loading={loading}
        error={error} onDismiss={() => setError(null)} />
    </div>
  )
}
