import { useState } from 'react'
import { EARTH, setChaos, setGravity, setTimeScale, useConstants } from './constants'
import './constants.css'

// "Constants of the Universe": the landing's physics, tweakable. Gravity and
// time feed the Rapier world in Playground.tsx; chaos makes things drift.

const PRESETS = [
  { label: 'Earth', g: EARTH },
  { label: 'Moon', g: 1.62 },
  { label: 'Jupiter', g: 24.8 },
  { label: 'Off', g: 0 },
]

function quip(g: number, time: number, chaos: boolean) {
  if (chaos) return 'Chaos on. Entropy was always going to win; we just sped it up.'
  if (time < 0.4) return 'Bullet time. Very anime. Please hold for the dramatic zoom.'
  if (g < 0.3) return 'Gravity off. Newton is spinning in his grave, and so is the football.'
  if (Math.abs(g - 1.62) < 0.3) return 'Moon gravity. Small step for man, giant leap for this football.'
  if (g > 20) return 'Jupiter. Everything weighs 2.5x more, including my deadlines.'
  if (Math.abs(g - EARTH) < 0.3) return '9.81 m/s². Boring, reliable, peer-reviewed.'
  if (g > EARTH) return 'Heavier than Earth. Gradient descent, but literal.'
  return 'Somewhere between the Moon and Earth. A rounding error with ambitions.'
}

export function ConstantsPanel() {
  const { gravity, timeScale, chaos } = useConstants()
  const [open, setOpen] = useState(true)
  return (
    <aside className="constants" aria-label="Constants of the universe">
      <button className="constants__head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>Constants of the Universe</span>
        <span>{open ? '–' : '+'}</span>
      </button>
      {open && (
        <div className="constants__body">
          <label>
            <span className="constants__row">
              <span>gravity g</span>
              <b>{gravity.toFixed(2)} m/s²</b>
            </span>
            <input type="range" min={0} max={25} step={0.01} value={gravity} onChange={(e) => setGravity(+e.target.value)} />
          </label>
          <div className="constants__presets">
            {PRESETS.map((p) => (
              <button key={p.label} aria-pressed={Math.abs(gravity - p.g) < 0.01} onClick={() => setGravity(p.g)}>
                {p.label}
              </button>
            ))}
          </div>
          <label>
            <span className="constants__row">
              <span>time</span>
              <b>{timeScale.toFixed(2)}×</b>
            </span>
            <input type="range" min={0.1} max={2} step={0.01} value={timeScale} onChange={(e) => setTimeScale(+e.target.value)} />
          </label>
          <span className="constants__row">
            <button className="constants__chaos" aria-pressed={chaos} onClick={() => setChaos(!chaos)}>
              Chaos {chaos ? 'on' : 'off'}
            </button>
            <span>kick the ball →</span>
          </span>
          <p className="constants__quip">{quip(gravity, timeScale, chaos)}</p>
        </div>
      )}
    </aside>
  )
}
