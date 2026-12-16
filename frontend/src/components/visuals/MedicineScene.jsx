/**
 * Decorative pharmaceutical-inspired CSS 3D scene.
 * No images, external services, canvas, or WebGL required.
 */
export function Capsule({ className = '' }) {
  return (
    <div className={`medicine-capsule ${className}`} aria-hidden="true">
      <span className="capsule-half capsule-half-teal" />
      <span className="capsule-half capsule-half-white" />
    </div>
  )
}

export default function MedicineScene() {
  return (
    <div className="medicine-scene" aria-hidden="true">
      <div className="medicine-grid" />
      <div className="medicine-halo" />
      <div className="orbit orbit-outer" />
      <div className="orbit orbit-inner" />
      <div className="scene-cross scene-cross-a">+</div>
      <div className="scene-cross scene-cross-b">+</div>
      <div className="scene-cross scene-cross-c">+</div>
      <div className="medicine-stage">
        <div className="stage-ring" />
        <div className="stage-ring stage-ring-small" />
        <div className="stage-light" />
      </div>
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
      <div className="medicine-scanner">
        <span /><span /><span /><span />
        <div className="medicine-scan-beam" />
      </div>
    </div>
  )
}
