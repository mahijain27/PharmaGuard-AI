import { useState } from 'react'
import FormField from './FormField'
import PageHeader from '../ui/PageHeader'
import VerdictCard from '../ui/VerdictCard'
import ScanLoader from '../ui/ScanLoader'
import ErrorAlert from '../ui/ErrorAlert'
import { addToHistory } from '../../utils/history'

export default function InvestigationWorkspace({ type, title, method, description, defaults, groups, samples, predict, submitLabel, loadingLabel }) {
  const [form, setForm] = useState(defaults)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange({ target: { name, value } }) {
    setForm((previous) => ({ ...previous, [name]: value === '' ? '' : Number(value) }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError(null)
    setReport(null)

    try {
      const input = Object.fromEntries(Object.entries(form).map(([name, value]) => [name, Number(value)]))
      const result = await predict(input)
      const entry = addToHistory({ type, input, result })
      setReport({ result, timestamp: entry?.timestamp ?? new Date().toISOString() })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  function loadSample(values) {
    setForm(values)
    setReport(null)
    setError(null)
  }

  return (
    <div className="shell investigation-page">
      <PageHeader eyebrow={method} title={title} description={description} />
      <div className="investigation-layout">
        <section className="intake" aria-labelledby="intake-heading">
          <div className="intake-heading">
            <h2 id="intake-heading">Submitted evidence</h2>
            <div className="sample-buttons" role="group" aria-label="Load an example">
              {samples.map(({ label, values }) => (
                <button className="action action-quiet" key={label} type="button" disabled={loading} onClick={() => loadSample(values)}>{label}</button>
              ))}
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            {groups.map(({ label, fields }) => (
              <fieldset key={label}>
                <legend>{label}</legend>
                <div className="fields">
                  {fields.map((field) => (
                    <FormField key={field.name} {...field} value={form[field.name]} onChange={handleChange} disabled={loading} />
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="form-actions">
              <button type="submit" className="action action-primary" disabled={loading}>
                {loading ? 'Analysing…' : submitLabel}<span className="arrow" aria-hidden="true" />
              </button>
              {report && <a className="text-link" href="#findings">View report <span aria-hidden="true">↓</span></a>}
            </div>
          </form>
        </section>
        <section className="findings" id="findings" tabIndex={-1} aria-label="Investigation findings" aria-busy={loading}>
          {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}
          {loading && <ScanLoader label={loadingLabel} />}
          {report && <VerdictCard type={type} {...report} />}
          {!error && !loading && !report && (
            <div className="report report-pending">
              <div className="report-meta"><h2>Investigation report</h2><span className="label">Awaiting submission</span></div>
              <div className="pending-content">
                <div className="pending-document" aria-hidden="true"><span /><span /><span /><i /></div>
                <p>Findings will appear here</p>
                <span>{type === 'batch' ? 'Run a batch review to see the finding and computed evidence.' : 'Scan a transaction to see the anomaly score and supporting evidence.'}</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
