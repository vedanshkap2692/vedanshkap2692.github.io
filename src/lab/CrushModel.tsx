import { useEffect, useRef, useState } from 'react'
import { MLP, spiral } from './mlp'
import { fit, useVisible } from './useVisible'

const DATA = spiral()
const TRAIN_STEPS = 1800
const QAT_STEPS = 400
const QAT_LR = 0.01

export function CrushModel() {
  const [wrap, visible] = useVisible<HTMLDivElement>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const net = useRef<MLP>(null as unknown as MLP)
  if (!net.current) net.current = new MLP()
  const budget = useRef(TRAIN_STEPS) // steps still to run
  const [bits, setBits] = useState(16)
  const [acc, setAcc] = useState(0)
  const [phase, setPhase] = useState<'training' | 'idle' | 'rescuing'>('training')
  const [step, setStep] = useState(0)

  useEffect(() => {
    net.current.bits = bits
    draw()
    setAcc(net.current.accuracy(DATA))
  }, [bits])

  useEffect(() => {
    if (!visible) return
    let raf = 0
    let frame = 0
    const tick = () => {
      if (budget.current > 0) {
        const lr = net.current.bits < 16 ? QAT_LR : 0.02
        for (let i = 0; i < 6 && budget.current > 0; i++, budget.current--) net.current.step(DATA, lr)
        setStep((s) => s + 6)
        if (frame++ % 4 === 0) {
          draw()
          setAcc(net.current.accuracy(DATA))
        }
        if (budget.current <= 0) {
          setPhase('idle')
          draw()
          setAcc(net.current.accuracy(DATA))
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [visible])

  function draw() {
    const c = canvas.current
    if (!c) return
    const { ctx, w, h } = fit(c)
    const N = 56
    const Ws = net.current.quantized()
    const cw = w / N
    const ch = h / N
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = (i / (N - 1)) * 2 - 1
        const y = 1 - (j / (N - 1)) * 2
        const p = net.current.forward(x, y, Ws).p1
        const a = Math.abs(p - 0.5) * 2
        ctx.fillStyle = p > 0.5 ? `rgba(226,92,44,${0.12 + 0.5 * a})` : `rgba(40,70,120,${0.12 + 0.5 * a})`
        ctx.fillRect(i * cw, j * ch, cw + 1, ch + 1)
      }
    for (const p of DATA) {
      ctx.beginPath()
      ctx.arc(((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h, 3, 0, Math.PI * 2)
      ctx.fillStyle = p.c ? '#e25c2c' : '#284678'
      ctx.strokeStyle = '#fbfaf6'
      ctx.lineWidth = 1
      ctx.fill()
      ctx.stroke()
    }
  }

  const verdict =
    acc > 0.95 ? 'Basically fine. Ship it.' : acc > 0.8 ? 'Confidently wrong in places. Very LLM of it.' : acc > 0.6 ? 'It has opinions. They are bad.' : 'Coin flip with extra steps.'

  return (
    <div ref={wrap} className="toy toy--crush">
      <canvas ref={canvas} className="toy__canvas toy__canvas--square" aria-label="Decision surface of a small neural network on a two-spiral dataset" />
      <div className="toy__controls">
        <label className="toy__slider">
          <span>
            Weight precision: <b>{bits === 16 ? 'fp16-ish (16 bits)' : `${bits} bit${bits > 1 ? 's' : ''}`}</b>
          </span>
          <input type="range" min={1} max={16} value={bits} onChange={(e) => setBits(+e.target.value)} />
        </label>
        <div className="toy__stats">
          <span>
            accuracy <b>{(acc * 100).toFixed(1)}%</b>
          </span>
          <span>{phase === 'training' ? `training… step ${step}` : phase === 'rescuing' ? 'quantization-aware retraining…' : verdict}</span>
        </div>
        <div className="toy__buttons">
          <button
            disabled={budget.current > 0}
            onClick={() => {
              budget.current = QAT_STEPS
              setPhase('rescuing')
            }}
          >
            QAT rescue at {bits} bit{bits > 1 ? 's' : ''}
          </button>
          <button
            disabled={budget.current > 0}
            onClick={() => {
              net.current = new MLP(Math.floor(Math.random() * 1e6) + 1)
              net.current.bits = 16
              setBits(16)
              budget.current = TRAIN_STEPS
              setStep(0)
              setPhase('training')
            }}
          >
            Retrain from scratch
          </button>
        </div>
      </div>
    </div>
  )
}
