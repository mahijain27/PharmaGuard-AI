import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import { getHistory, clearHistory } from '../utils/history'
import { formatTimestamp, formatScore } from '../utils/format'

const filters = [
  { key: 'all', label: 'All cases' },
  { key: 'batch', label: 'Batches' },
  { key: 'transaction', label: 'Transactions' },
]

function HistoryRow({ entry }) {
  const isBatch = entry.type === 'batch'
  const result = entry.result ?? {}
  return (
    <tr role="row">
      <td role="cell" data-label="Recorded"><time dateTime={entry.timestamp}>{formatTimestamp(entry.timestamp)}</time></td>
      <td role="cell" data-label="Record">{isBatch ? 'Batch' : 'Transaction'}</td>
      <td role="cell" data-label="Finding" className="ledger-finding" data-flagged={result.prediction === 1}>{result.label ?? '—'}</td>
      <td role="cell" data-label="Score">
        <strong>{formatScore(isBatch ? result.confidence : result.anomaly_score)}</strong>
        <small>{isBatch ? 'Confidence' : 'Anomaly score'}</small>
      </td>
      <td role="cell" data-label="Risk"><span className="risk-label" data-risk={result.risk_level}>{result.risk_level ?? '—'}</span></td>
    </tr>
  )
}

export default function DashboardPage() {
  const [history, setHistory] = useState(getHistory)
  const [filter, setFilter] = useState('all')
  const batches = history.filter((entry) => entry.type === 'batch')
  const transactions = history.filter((entry) => entry.type === 'transaction')
  const filtered = history.filter((entry) => filter === 'all' || entry.type === filter)

  function handleClear() {
    if (!window.confirm('Clear all prediction history? This cannot be undone.')) return
    clearHistory()
    setHistory(getHistory())
    setFilter('all')
  }

  return (
    <div className="shell dashboard">
      <PageHeader eyebrow="Local records" title="Case log" description="Review batch and distribution findings saved on this device.">
        {history.length > 0 && <button type="button" className="action action-danger" onClick={handleClear}>Clear history</button>}
      </PageHeader>
      <div className="ledger-layout">
        <aside className="ledger-summary" aria-labelledby="ledger-summary-title">
          <h2 id="ledger-summary-title">Activity summary</h2>
          <dl>
            <div className="ledger-total"><dt>Total checks</dt><dd>{history.length}</dd></div>
            <div><dt>Batches reviewed</dt><dd>{batches.length}</dd></div>
            <div><dt>Transactions scanned</dt><dd>{transactions.length}</dd></div>
            <div><dt>Batches flagged</dt><dd>{batches.filter((entry) => entry.result?.prediction === 1).length}</dd></div>
            <div><dt>Anomalies found</dt><dd>{transactions.filter((entry) => entry.result?.prediction === 1).length}</dd></div>
          </dl>
        </aside>
        <section className="ledger" aria-labelledby="ledger-title">
          <div className="ledger-heading">
            <h2 id="ledger-title">Recorded findings</h2>
            {history.length > 0 && (
              <div className="ledger-filters" role="group" aria-label="Filter findings">
                {filters.map(({ key, label }) => (
                  <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
                ))}
              </div>
            )}
          </div>
          {filtered.length > 0 ? (
            <table role="table" className="ledger-table" aria-label="Recorded findings">
              <thead role="rowgroup"><tr role="row">{['Recorded', 'Record', 'Finding', 'Score', 'Risk'].map((heading) => <th role="columnheader" key={heading} scope="col">{heading}</th>)}</tr></thead>
              <tbody role="rowgroup">{filtered.map((entry) => <HistoryRow key={entry.id} entry={entry} />)}</tbody>
            </table>
          ) : (
            <div className="ledger-empty">
              <h3>{history.length ? 'No matching cases' : 'No investigations recorded'}</h3>
              {history.length ? <p>Choose another filter to see your saved results.</p> : (
                <>
                  <p>Run a batch review or scan a transaction to start the case log.</p>
                  <div className="lead-actions">
                    <Link to="/verify" className="action action-primary">Review a batch <span className="arrow" aria-hidden="true" /></Link>
                    <Link to="/anomaly" className="text-link">Scan a transaction <span className="arrow" aria-hidden="true" /></Link>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
