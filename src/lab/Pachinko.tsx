import { useEffect, useRef, useState } from 'react'
import { fit, useVisible } from './useVisible'

const PROMPT = 'The model said it was 100% sure, which means it was'
const BINS = [
  { tok: 'wrong', logit: 3.0 },
  { tok: 'guessing', logit: 2.4 },
  { tok: 'hallucinating', logit: 2.1 },
  { tok: 'right', logit: 0.9 },
  { tok: 'a Tuesday', logit: -0.4 },
  { tok: 'sentient', logit: -1.3 },
]

function softmax(T: number) {
  const z = BINS.map((b) => b.logit / T)
  const m = Math.max(...z)
  const e = z.map((v) => Math.exp(v - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / s)
}

type Ball = { x: number; y: number; vx: number; vy: number; target: number; done: boolean }

export function Pachinko() {
  const [wrap, visible] = useVisible<HTMLDivElement>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [T, setT] = useState(1)
  const TRef = useRef(1)
  TRef.current = T
  const balls = useRef<Ball[]>([])
  const counts = useRef(BINS.map(() => 0))
  const [last, setLast] = useState<string | null>(null)
  const [, force] = useState(0)

  const drop = (n: number) => {
    const c = canvas.current
    if (!c) return
    const w = c.getBoundingClientRect().width
    const p = softmax(TRef.current)
    for (let k = 0; k < n; k++) {
      let r = Math.random()
      let target = 0
      while (target < p.length - 1 && r > p[target]) r -= p[target++]
      balls.current.push({ x: w / 2 + (Math.random() - 0.5) * 20, y: -10 - k * 14, vx: (Math.random() - 0.5) * 0.6, vy: 0, target, done: false })
    }
  }

  useEffect(() => {
    if (!visible) return
    let raf = 0
    const tick = () => {
      const c = canvas.current
      if (!c) return
      const { ctx, w, h } = fit(c)
      const binTop = h - 70
      const binW = w / BINS.length
      // pegs on a staggered grid
      const pegs: [number, number][] = []
      for (let row = 0; row < 7; row++) {
        const n = row % 2 ? 9 : 10
        for (let i = 0; i < n; i++) pegs.push([((i + (row % 2 ? 1 : 0.5)) / 10) * w, 40 + row * ((binTop - 70) / 7)])
      }
      const temp = TRef.current
      for (const b of balls.current) {
        if (b.done) continue
        b.vy += 0.25
        // the "temperature drift": low T steers hard toward the sampled bin, high T barely
        const tx = (b.target + 0.5) * binW
        b.vx += ((tx - b.x) / w) * (0.5 / Math.max(temp, 0.3)) * 0.6
        b.vx *= 0.985
        b.x += b.vx
        b.y += b.vy
        for (const [px, py] of pegs) {
          const dx = b.x - px
          const dy = b.y - py
          const d = Math.hypot(dx, dy)
          if (d < 9 && d > 0) {
            const nx = dx / d
            const ny = dy / d
            const dot = b.vx * nx + b.vy * ny
            if (dot < 0) {
              b.vx -= 1.6 * dot * nx
              b.vy -= 1.6 * dot * ny
            }
            b.x = px + nx * 9
            b.y = py + ny * 9
            b.vx += (Math.random() - 0.5) * temp * 0.8
          }
        }
        if (b.x < 5 || b.x > w - 5) b.vx *= -0.6
        b.x = Math.min(w - 5, Math.max(5, b.x))
        if (b.y > h - 8) {
          b.done = true
          const bin = Math.min(BINS.length - 1, Math.max(0, Math.floor(b.x / binW)))
          counts.current[bin]++
          setLast(BINS[bin].tok)
        }
      }
      balls.current = balls.current.filter((b) => !b.done)

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#2b2925'
      for (const [px, py] of pegs) {
        ctx.beginPath()
        ctx.arc(px, py, 3.5, 0, Math.PI * 2)
        ctx.fill()
      }
      const p = softmax(temp)
      const total = counts.current.reduce((a, b) => a + b, 0) || 1
      ctx.textAlign = 'center'
      BINS.forEach((bin, i) => {
        const x = i * binW
        ctx.strokeStyle = '#2b2925'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, binTop)
        ctx.lineTo(x, h)
        ctx.stroke()
        const fill = (counts.current[i] / total) * 60
        ctx.fillStyle = 'rgba(226,92,44,0.75)'
        ctx.fillRect(x + 4, h - fill, binW - 8, fill)
        ctx.fillStyle = '#141210'
        ctx.font = `600 ${Math.max(10, Math.min(13, binW / 7))}px "Courier Prime", monospace`
        ctx.fillText(bin.tok, x + binW / 2, binTop - 18)
        ctx.fillStyle = '#7a766e'
        ctx.font = '11px "Courier Prime", monospace'
        ctx.fillText(`p=${p[i].toFixed(2)}`, x + binW / 2, binTop - 5)
      })
      ctx.fillStyle = '#e25c2c'
      for (const b of balls.current) {
        ctx.beginPath()
        ctx.arc(b.x, b.y, 5, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [visible])

  return (
    <div ref={wrap} className="toy toy--pachinko">
      <p className="toy__prompt">
        “{PROMPT} <b className="toy__sampled">{last ?? '___'}</b>”
      </p>
      <canvas ref={canvas} className="toy__canvas toy__canvas--tall" aria-label="Pachinko board whose bins are candidate next tokens, with a temperature dial" />
      <div className="toy__controls">
        <label className="toy__slider">
          <span>
            Temperature <b>{T.toFixed(2)}</b> {T < 0.4 ? '(boring, correct-ish)' : T > 2 ? '(poet on espresso)' : ''}
          </span>
          <input type="range" min={0.1} max={3} step={0.05} value={T} onChange={(e) => setT(+e.target.value)} />
        </label>
        <div className="toy__buttons">
          <button className="toy__go" onClick={() => drop(1)}>
            Sample one token
          </button>
          <button onClick={() => drop(25)}>Sample 25</button>
          <button
            onClick={() => {
              counts.current = BINS.map(() => 0)
              setLast(null)
              force((n) => n + 1)
            }}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
