import { useEffect, useRef, useState } from 'react'
import { fit, local, useVisible } from './useVisible'

const TOKENS = ['Oh', 'great', 'another', 'meeting', 'that', 'could', 'have', 'been', 'an', 'email']

// Hand-authored, illustrative attention weights: [from, to, weight 0..1]
const HEADS: { name: string; note: string; links: [number, number, number][] }[] = [
  {
    name: 'Head 3.7 · sarcasm detector',
    note: '"great" next to "meeting" is never a compliment. This head knows.',
    links: [[1, 0, 0.9], [1, 3, 1], [1, 9, 0.85], [0, 3, 0.4], [2, 3, 0.5], [3, 9, 0.6]],
  },
  {
    name: 'Head 1.2 · grammar pedant',
    note: 'Mostly looks at its neighbours, like a well-behaved n-gram.',
    links: [[0, 1, 0.7], [1, 2, 0.4], [2, 3, 0.8], [3, 4, 0.6], [4, 5, 0.5], [5, 6, 0.9], [6, 7, 0.9], [7, 8, 0.5], [8, 9, 0.9]],
  },
  {
    name: 'Head 5.1 · coreference',
    note: '"that" points back to "meeting". "an" knows a noun is coming.',
    links: [[4, 3, 1], [8, 9, 0.9], [2, 3, 0.8], [7, 9, 0.5], [5, 4, 0.4]],
  },
]

type Node = { x: number; y: number; vx: number; vy: number; w: number }

export function AttentionSprings() {
  const [wrap, visible] = useVisible<HTMLDivElement>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [head, setHead] = useState(0)
  const headRef = useRef(0)
  headRef.current = head
  const nodes = useRef<Node[]>([])
  const drag = useRef<number | null>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const c = canvas.current!
    const { w, h } = fit(c)
    nodes.current = TOKENS.map((t, i) => ({ x: w * (0.1 + 0.8 * (i / (TOKENS.length - 1))), y: h / 2 + (i % 2 ? 20 : -20), vx: 0, vy: 0, w: t.length * 9 + 18 }))
  }, [])

  useEffect(() => {
    // a nudge so a head switch is visible as motion
    for (const n of nodes.current) {
      n.vx += (Math.random() - 0.5) * 6
      n.vy += (Math.random() - 0.5) * 6
    }
  }, [head])

  useEffect(() => {
    if (!visible) return
    let raf = 0
    const tick = () => {
      const c = canvas.current
      if (!c) return
      const { ctx, w, h } = fit(c)
      const N = nodes.current
      const links = HEADS[headRef.current].links
      // springs: strong attention pulls tokens close
      for (const [a, b, wt] of links) {
        const A = N[a]
        const B = N[b]
        const dx = B.x - A.x
        const dy = B.y - A.y
        const d = Math.hypot(dx, dy) || 1
        const rest = 70 + (1 - wt) * 90
        const F = 0.02 * wt * (d - rest)
        A.vx += (F * dx) / d
        A.vy += (F * dy) / d
        B.vx -= (F * dx) / d
        B.vy -= (F * dy) / d
      }
      // everyone dislikes everyone a little (Coulomb), and the middle pulls gently
      for (let i = 0; i < N.length; i++) {
        for (let j = i + 1; j < N.length; j++) {
          const dx = N[j].x - N[i].x
          const dy = N[j].y - N[i].y
          const d2 = Math.max(dx * dx + dy * dy, 400)
          const F = 900 / d2
          const d = Math.sqrt(d2)
          N[i].vx -= (F * dx) / d
          N[i].vy -= (F * dy) / d
          N[j].vx += (F * dx) / d
          N[j].vy += (F * dy) / d
        }
        N[i].vx += (w / 2 - N[i].x) * 0.0015
        N[i].vy += (h / 2 - N[i].y) * 0.004
      }
      N.forEach((n, i) => {
        if (drag.current === i) {
          n.x = pointer.current.x
          n.y = pointer.current.y
          n.vx = n.vy = 0
          return
        }
        n.vx *= 0.88
        n.vy *= 0.88
        n.x = Math.min(w - n.w / 2, Math.max(n.w / 2, n.x + n.vx))
        n.y = Math.min(h - 16, Math.max(16, n.y + n.vy))
      })
      ctx.clearRect(0, 0, w, h)
      for (const [a, b, wt] of links) {
        ctx.strokeStyle = `rgba(226,92,44,${0.2 + 0.8 * wt})`
        ctx.lineWidth = 1 + wt * 4
        ctx.beginPath()
        // a little coil so it reads as a spring
        const A = N[a]
        const B = N[b]
        const steps = 16
        for (let s = 0; s <= steps; s++) {
          const t = s / steps
          const px = A.x + (B.x - A.x) * t
          const py = A.y + (B.y - A.y) * t
          const d = Math.hypot(B.x - A.x, B.y - A.y) || 1
          const off = s === 0 || s === steps ? 0 : Math.sin(s * Math.PI) * 0 + (s % 2 ? 5 : -5) * wt
          const nx = -(B.y - A.y) / d
          const ny = (B.x - A.x) / d
          if (s === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px + nx * off, py + ny * off)
        }
        ctx.stroke()
      }
      ctx.font = '600 14px "Courier Prime", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      N.forEach((n, i) => {
        ctx.fillStyle = drag.current === i ? '#141210' : '#fbfaf6'
        ctx.strokeStyle = '#141210'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.roundRect(n.x - n.w / 2, n.y - 14, n.w, 28, 6)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = drag.current === i ? '#fbfaf6' : '#141210'
        ctx.fillText(TOKENS[i], n.x, n.y + 1)
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [visible])

  const hit = (x: number, y: number) => nodes.current.findIndex((n) => Math.abs(n.x - x) < n.w / 2 && Math.abs(n.y - y) < 16)

  return (
    <div ref={wrap} className="toy toy--attn">
      <canvas
        ref={canvas}
        className="toy__canvas toy__canvas--wide toy__canvas--grab"
        aria-label="Tokens of a sarcastic sentence connected by springs whose stiffness is the attention weight"
        onPointerDown={(e) => {
          const p = local(e.currentTarget, e)
          const i = hit(p.x, p.y)
          if (i >= 0) {
            drag.current = i
            pointer.current = p
            e.currentTarget.setPointerCapture(e.pointerId)
          }
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) pointer.current = local(e.currentTarget, e)
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      />
      <div className="toy__controls">
        <div className="toy__buttons" role="group" aria-label="Attention head">
          {HEADS.map((h, i) => (
            <button key={h.name} aria-pressed={head === i} onClick={() => setHead(i)}>
              {h.name}
            </button>
          ))}
        </div>
        <p className="toy__stats">{HEADS[head].note}</p>
      </div>
    </div>
  )
}
