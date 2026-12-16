import FormField from '../forms/FormField'
import VerdictCard from './VerdictCard'
import ScanLoader from './ScanLoader'
import ErrorAlert from './ErrorAlert'

function PendingReport({ type }) {
  return <section className="pending-report">
    <div className="pending-report-top"><span className="section-label">Investigation report</span><span className="section-label">Not submitted</span></div>
    <div className="paper-preview" aria-hidden="true"><span/><span/><span/><i/><i/><i/><i/></div>
    <h2>Awaiting evidence.</h2>
    <p>Submit the {type === 'batch' ? 'batch' : 'transaction'} record to produce the model result and computed evidence.</p>
  </section>
}

export default function InvestigationWorkspace({type, groups, fields, form, handleChange, handleSubmit, result, loading, error, onDismiss}) {
  const batch = type === 'batch'
  return (
    <div className="investigation-workspace">
      <section className="evidence-form">
        <div className="evidence-form-head"><span className="section-label">Input record</span><h2>{batch?'Batch evidence':'Transaction evidence'}</h2><span className="field-count">{fields.length} input fields · all required</span></div>
        <form onSubmit={handleSubmit}>
          {groups.map(group=><fieldset disabled={loading} className="evidence-group" key={group.title}><legend>{group.title}</legend><div className="evidence-fields">{group.names.map(name=>{
            const field=fields.find(f=>f.name===name)
            return <FormField key={name} {...field} value={form[name]} onChange={handleChange} disabled={loading}/>
          })}</div></fieldset>)}
          <div className="submit-row"><button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Processing…' : batch ? 'Run verification' : 'Scan transaction'}<span aria-hidden="true">↗</span></button><span>Model results are based on submitted data.</span></div>
        </form>
      </section>
      <div className="report-column" aria-busy={loading}>
        {error && <ErrorAlert message={error} onDismiss={onDismiss}/>}
        {loading ? <ScanLoader label={batch?'Examining batch record…':'Computing anomaly score…'}/> : result ? <VerdictCard result={result} type={type}/> : <PendingReport type={type}/>}
      </div>
    </div>
  )
}
