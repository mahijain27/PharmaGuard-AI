import { useId, useState } from 'react'

const specimens = [
  { key: 'bottle', label: 'Bottle', focus: 'Closure & label', detail: 'Check the cap and seal for tampering. Match the printed label and batch code to the shipment record.' },
  { key: 'blister', label: 'Blister', focus: 'Foil & pockets', detail: 'Look for torn foil, broken seals or pockets that differ in shape or alignment.' },
  { key: 'capsules', label: 'Capsules', focus: 'Seam & surface', detail: 'Compare seams, finish and color between units. Record any visible variation for follow-up.' },
]

export function Capsule({ className = '' }) {
  return (
    <div className={`medicine-capsule ${className}`} aria-hidden="true">
      <span className="capsule-half capsule-half-teal" />
      <span className="capsule-half capsule-half-white" />
    </div>
  )
}

export default function MedicineScene() {
  const [selected, setSelected] = useState('bottle')
  const [angle, setAngle] = useState(0)
  const angleId = useId()
  const specimen = specimens.find(({ key }) => key === selected)

  function select(key) {
    if (key === selected) return
    setSelected(key)
    setAngle(0)
  }

  return (
    <section className="inspection" aria-labelledby="inspection-heading">
      <div className="inspection-head">
        <h2 id="inspection-heading"><span className="registration-mark" aria-hidden="true" /> Specimen viewer</h2>
        <span className="label">Reference models</span>
      </div>
      <div className="medicine-scene" data-specimen={selected} style={{ '--rotation': `${angle}deg` }} aria-hidden="true">
        <div className="scan-plate" />
        <div className="scene-ticks" />
        <div className="scene-register scene-register-tl" />
        <div className="scene-register scene-register-tr" />
        <div className="scene-register scene-register-bl" />
        <div className="scene-register scene-register-br" />
        <div className="blister-float">
          <div className="blister-pack">
            <div className="blister-top"><span>PHARMA</span><span>RX</span></div>
            <div className="blister-pockets">
              {Array.from({ length: 8 }, (_, i) => <span key={i} className="blister-pocket"><i /></span>)}
            </div>
            <div className="blister-bottom" />
          </div>
        </div>
        <div className="bottle-float">
          <div className="medicine-bottle">
            <div className="bottle-cap" />
            <div className="bottle-neck" />
            <div className="bottle-body">
              <div className="bottle-label">
                <span className="bottle-brand"><i /> PHARMA</span>
                <strong>MEDICINE</strong>
                <span className="bottle-label-stripe" />
                <span className="bottle-barcode" />
                <span className="bottle-caption">BATCH RECORD</span>
              </div>
            </div>
          </div>
        </div>
        <div className="capsule-float capsule-float-one"><Capsule /></div>
        <div className="capsule-float capsule-float-two"><Capsule className="capsule-ivory" /></div>
        <div className="capsule-float capsule-float-three"><Capsule className="capsule-blue" /></div>
        <span className="specimen-callout">{specimen.focus}</span>
      </div>
      <div className="viewer-controls">
        <div className="specimen-choices" role="group" aria-label="Select specimen">
          {specimens.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={selected === key} onClick={() => select(key)}>{label}</button>
          ))}
        </div>
        <div className="viewer-angle">
          <label htmlFor={angleId}>Rotate <span className="sr-only">{specimen.label.toLowerCase()}</span></label>
          <input id={angleId} type="range" min="-70" max="70" value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
          <output htmlFor={angleId} aria-live="off">{angle}°</output>
          <button type="button" className="angle-reset" onClick={() => setAngle(0)} aria-label="Reset rotation">↺</button>
        </div>
      </div>
      <p className="inspection-detail" aria-live="polite">{specimen.detail}</p>
    </section>
  )
}
