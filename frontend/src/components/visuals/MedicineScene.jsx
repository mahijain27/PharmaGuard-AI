import { useState } from 'react'

export function Capsule({ className = '' }) {
  return (
    <div className={`medicine-capsule ${className}`} aria-hidden="true">
      <span className="capsule-half capsule-half-teal" />
      <span className="capsule-half capsule-half-white" />
    </div>
  )
}

function Bottle() {
  return (
    <div className="medicine-bottle">
      <div className="bottle-cap" />
      <div className="bottle-neck" />
      <div className="bottle-body">
        <div className="bottle-label">
          <span className="bottle-brand"><i /> PHARMA / LAB</span>
          <strong>MEDICINE</strong>
          <span className="bottle-label-stripe" />
          <span className="bottle-barcode" />
          <span className="bottle-caption">BATCH RECORD · SAMPLE</span>
        </div>
      </div>
    </div>
  )
}

function Blister() {
  return (
    <div className="blister-pack">
      <div className="blister-top"><span>PHARMA</span><span>RX</span></div>
      <div className="blister-pockets">
        {Array.from({ length: 8 }, (_, i) => <span key={i} className="blister-pocket"><i /></span>)}
      </div>
      <div className="blister-bottom" />
    </div>
  )
}

const SPECIMENS = {
  bottle: { name: 'Bottle', detail: 'Examine closure, printed label and batch identifiers.', markers: ['Closure / cap', 'Printed label', 'Barcode'] },
  blister: { name: 'Blister', detail: 'Examine foil, pocket integrity and printed information.', markers: ['Foil surface', 'Tablet pocket', 'Printed code'] },
  capsule: { name: 'Capsule', detail: 'Inspect capsule shape, seam and surface appearance.', markers: ['Outer shell', 'Joining seam', 'Surface'] },
}

export default function MedicineScene() {
  const [specimen, setSpecimen] = useState('bottle')
  const [angle, setAngle] = useState(0)
  const [guides, setGuides] = useState(true)
  const current = SPECIMENS[specimen]
  const selectSpecimen = key => { setSpecimen(key); setAngle(0) }
  return (
    <section className="specimen-viewer" aria-label="Interactive illustrative packaging inspection">
      <div className="specimen-heading">
        <span className="section-label">Specimen viewer</span>
        <span className="specimen-type">Illustrative model</span>
      </div>
      <div className="specimen-stage" data-specimen={specimen} data-guides={guides}>
        <div className="specimen-artwork" aria-hidden="true">
          <div className="stage-cross cross-one" /><div className="stage-cross cross-two" />
          <div className="stage-cross cross-three" /><div className="stage-cross cross-four" />
          <div className="specimen-grid"/>
          <div className="specimen-scale"><span/><span/><span/><span/><span/><span/><span/><span/><span/></div>
          <div className="specimen-shadow"/>
          <div className={`specimen-object specimen-object-${specimen}`} style={{'--view-angle': `${angle}deg`}}>
            {specimen === 'bottle' && <Bottle />}
            {specimen === 'blister' && <Blister />}
            {specimen === 'capsule' && <><Capsule/><div className="secondary-capsule"><Capsule className="capsule-ivory"/></div><div className="tertiary-capsule"><Capsule className="capsule-blue"/></div></>}
          </div>
          {guides && <div className="inspection-marks">{current.markers.map((marker,i)=><div key={marker} className={`inspection-mark mark-${i+1}`}><i/><span>{marker}</span></div>)}</div>}
          <div className="stage-orientation">VIEW / {angle === 0 ? 'FRONT' : `${angle > 0 ? '+' : ''}${angle}°`}</div>
        </div>
      </div>
      <div className="specimen-controls">
        <div className="specimen-choices" aria-label="Choose specimen">
          {Object.entries(SPECIMENS).map(([key, item])=><button key={key} type="button" aria-pressed={key===specimen} onClick={()=>selectSpecimen(key)}>{item.name}</button>)}
        </div>
        <div className="specimen-orientation">
          <label htmlFor="specimen-angle">Rotate view</label>
          <input id="specimen-angle" aria-label="Rotate specimen view" type="range" min="-40" max="40" step="1" value={angle} onChange={e=>setAngle(Number(e.target.value))}/>
          <output htmlFor="specimen-angle">{angle}°</output>
          <button type="button" className="text-button" onClick={()=>setAngle(0)}>Reset</button>
        </div>
        <div className="specimen-notes">
          <p aria-live="polite">{current.detail}</p>
          <label className="guide-toggle"><input type="checkbox" checked={guides} onChange={e=>setGuides(e.target.checked)}/> <span>Guides</span></label>
        </div>
      </div>
    </section>
  )
}
