import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import { getHistory, clearHistory, getHistoryStats } from '../utils/history'
import { formatTimestamp, formatScore } from '../utils/format'

const FILTERS = [{key:'all',label:'All records'},{key:'batch',label:'Batches'},{key:'transaction',label:'Transactions'}]

function HistoryRow({ entry }) {
  const batch=entry.type==='batch'
  const r=entry.result || {}
  const tone=r.risk_level==='HIGH'?'alert':r.risk_level==='MEDIUM'?'caution':r.risk_level==='LOW'?'positive':'neutral'
  return <tr>
    <td>{formatTimestamp(entry.timestamp)}</td>
    <td>{batch?'Batch':'Transaction'}</td>
    <td><span className={`archive-verdict ${r.prediction===1?'flagged':''}`}>{r.label || '—'}</span></td>
    <td><strong>{formatScore(batch?r.confidence:r.anomaly_score)}</strong><small>{batch?'Confidence':'Anomaly score'}</small></td>
    <td><span className={`risk-label tone-${tone}`}>{r.risk_level || '—'}</span></td>
  </tr>
}

export default function DashboardPage() {
  const [history,setHistory]=useState(getHistory)
  const [stats,setStats]=useState(getHistoryStats)
  const [filter,setFilter]=useState('all')
  function handleClear(){
    if(window.confirm('Clear all prediction history? This cannot be undone.')){
      clearHistory();setHistory(getHistory());setStats(getHistoryStats())
    }
  }
  const filtered=history.filter(h=>filter==='all'||h.type===filter)
  const summary=[
    ['Total checks',stats.total],['Batches verified',stats.batchTotal],['Transactions scanned',stats.transactionTotal],
    ['Batches flagged',stats.counterfeits],['Anomalies found',stats.anomalies],
  ]
  return <div className="site-width archive-page">
    <PageHeader eyebrow="Local records / Screening history" title="Investigation log" description="Review previous batch and transaction checks stored on this device. Records reflect model predictions, not confirmed incidents.">
      {history.length > 0 && <button onClick={handleClear} className="btn-ghost destructive">Clear history</button>}
    </PageHeader>
    <section className="archive-summary" aria-label="Investigation totals">
      {summary.map(([label,value],i)=><div key={label} className={i>2&&value>0?'summary-flagged':''}><span>{label}</span><strong>{value}</strong></div>)}
    </section>
    <section className="archive-register">
      <div className="register-heading">
        <div><span className="section-label">Local register</span><h2>Screening records</h2></div>
        {history.length>0 && <div className="register-filters" aria-label="Filter screening records">{FILTERS.map(f=><button key={f.key} type="button" aria-pressed={filter===f.key} onClick={()=>setFilter(f.key)}>{f.label}</button>)}</div>}
      </div>
      {history.length>0 ? <>
        <div className="archive-table-scroll" role="region" aria-label="Screening record table" tabIndex={0}>
          <table className="archive-table">
            <thead><tr><th scope="col">Recorded</th><th scope="col">Type</th><th scope="col">Result</th><th scope="col">Model score</th><th scope="col">Risk</th></tr></thead>
            <tbody>{filtered.map(entry=><HistoryRow key={entry.id} entry={entry}/>)}</tbody>
          </table>
        </div>
        {filtered.length===0&&<div className="archive-empty"><h3>No matching records.</h3><p>Choose another filter to view saved checks.</p></div>}
      </> : <div className="archive-empty">
        <span className="section-label">No records saved</span><h3>Start an investigation.</h3><p>Your screening results will appear here when you run a check.</p>
        <div><Link to="/verify" className="btn-primary">Verify a batch ↗</Link><Link to="/anomaly" className="btn-ghost">Scan a transaction ↗</Link></div>
      </div>}
      <div className="register-footer"><span>{filtered.length} {filtered.length===1?'record':'records'} shown</span><span>Browser storage · Up to 200 recent checks</span></div>
    </section>
  </div>
}
