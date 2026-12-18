import InvestigationWorkspace from '../components/forms/InvestigationWorkspace'
import { predictBatch } from '../services/api'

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

const GROUPS = [
  { label: 'Batch identity', fields: [
    { name: 'supplier_id', label: 'Supplier ID', type: 'number', min: 1, max: 500, hint: '1–20 = known suppliers' },
    { name: 'label_language_count', label: 'Label language count', type: 'number', min: 1, max: 10 },
    { name: 'distributor_verified', label: 'Distributor verified', options: BINARY_OPTS },
    { name: 'regulatory_approval_code', label: 'Regulatory approval code', type: 'number', min: 1, max: 9999, hint: 'Enter the printed code (1–9999)' },
  ] },
  { label: 'Transit & pricing', fields: [
    { name: 'temperature_log', label: 'Temperature log (°C)', type: 'number', step: '0.1', min: -20, max: 50, hint: 'Reference cold chain: ~5°C' },
    { name: 'humidity_log', label: 'Humidity log (%)', type: 'number', step: '0.1', min: 0, max: 100, hint: 'Reference range: 30–60%' },
    { name: 'shipment_duration_days', label: 'Shipment duration (days)', type: 'number', min: 1, max: 180 },
    { name: 'price_deviation_pct', label: 'Price deviation (%)', type: 'number', step: '0.1', min: -100, max: 100, hint: 'Negative = cheaper than market' },
    { name: 'reorder_frequency', label: 'Reorder frequency', type: 'number', min: 1, max: 200 },
  ] },
  { label: 'Packaging checks', fields: [
    { name: 'barcode_checksum_valid', label: 'Barcode checksum valid', options: BINARY_OPTS },
    { name: 'packaging_seal_intact', label: 'Packaging seal intact', options: BINARY_OPTS },
    { name: 'expiry_date_format_valid', label: 'Expiry date format valid', options: BINARY_OPTS },
    { name: 'lot_number_format_valid', label: 'Lot number format valid', options: BINARY_OPTS },
  ] },
]

export default function BatchPage() {
  return (
    <InvestigationWorkspace
      type="batch"
      title="Batch authenticity"
      method="Random Forest / Batch review"
      description="Inspect supplier metadata, handling conditions, and packaging checks for a single batch."
      defaults={DEFAULTS}
      groups={GROUPS}
      samples={[
        { label: 'Load genuine sample', values: SAMPLES.genuine },
        { label: 'Load suspicious sample', values: SAMPLES.counterfeit },
      ]}
      predict={predictBatch}
      submitLabel="Run verification"
      loadingLabel="Scoring batch evidence…"
    />
  )
}
