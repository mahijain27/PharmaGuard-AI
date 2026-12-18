import InvestigationWorkspace from '../components/forms/InvestigationWorkspace'
import { predictTransaction } from '../services/api'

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

const GROUPS = [
  { label: 'Shipment details', fields: [
    { name: 'order_quantity', label: 'Order quantity (units)', type: 'number', step: '1', min: 0, hint: 'Normal: ~500 units' },
    { name: 'delivery_time_hours', label: 'Delivery time (hours)', type: 'number', step: '0.1', min: 0, hint: 'Normal: ~24 hours' },
    { name: 'invoice_amount_usd', label: 'Invoice amount (USD)', type: 'number', step: '1', min: 0, hint: 'Normal: ~$10,000' },
    { name: 'customs_clearance_days', label: 'Customs clearance (days)', type: 'number', step: '0.1', min: 0, hint: 'Normal: ~2 days' },
    { name: 'storage_temp_avg', label: 'Avg storage temp (°C)', type: 'number', step: '0.1', min: -30, max: 60, hint: 'Normal: ~5°C' },
  ] },
  { label: 'Exceptions & returns', fields: [
    { name: 'return_rate_pct', label: 'Return rate (%)', type: 'number', step: '0.1', min: 0, max: 100, hint: 'Normal: ~2%' },
    { name: 'complaint_count', label: 'Complaint count', type: 'number', min: 0, hint: 'Normal: ~1' },
    { name: 'route_deviation_km', label: 'Route deviation (km)', type: 'number', step: '0.1', min: 0, hint: 'Normal: ~5 km' },
  ] },
]

export default function TransactionPage() {
  return (
    <InvestigationWorkspace
      type="transaction"
      title="Distribution anomalies"
      method="Isolation Forest / Transaction review"
      description="Screen a distribution transaction using order, delivery and exception records."
      defaults={DEFAULTS}
      groups={GROUPS}
      samples={[
        { label: 'Load normal sample', values: SAMPLES.normal },
        { label: 'Load anomaly sample', values: SAMPLES.anomaly },
      ]}
      predict={predictTransaction}
      submitLabel="Scan transaction"
      loadingLabel="Computing anomaly score…"
    />
  )
}
