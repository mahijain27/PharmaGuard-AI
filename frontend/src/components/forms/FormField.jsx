export default function FormField({ label, name, type = 'number', value, onChange, step, min, max, hint, disabled, options }) {
  const shared = { id:name, name, value, onChange, disabled, required:true, className:'field-input', 'aria-describedby':hint ? `${name}-hint` : undefined }
  return (
    <div className="field">
      <label htmlFor={name} className="field-label">{label}</label>
      {options ? <select {...shared}>{options.map(opt => <option key={opt.value} value={opt.value}>{opt.text}</option>)}</select>
        : <input {...shared} type={type} step={step} min={min} max={max}/>}
      {hint && <p className="field-hint" id={`${name}-hint`}>{hint}</p>}
    </div>
  )
}
