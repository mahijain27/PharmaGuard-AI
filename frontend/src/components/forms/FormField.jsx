import { useId } from 'react'

export default function FormField({ label, name, type = 'number', value, onChange, step, min, max, hint, disabled, options }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const control = { id, name, value, onChange, disabled, required: true, 'aria-describedby': hintId }

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select {...control}>
          {options.map(({ value: optionValue, text }) => <option key={optionValue} value={optionValue}>{text}</option>)}
        </select>
      ) : (
        <input {...control} type={type} step={step} min={min} max={max} />
      )}
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
    </div>
  )
}
