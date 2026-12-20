import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { DPR, useVisible } from './useVisible'

type Bump = { x: number; z: number; a: number; s: number }
const START_BUMPS: Bump[] = [
  { x: -1.4, z: -1.1, a: -1.3, s: 0.7 }, // the global minimum
  { x: 1.1, z: 1.0, a: -0.7, s: 0.5 }, // a tempting local one
  { x: 0.4, z: -0.2, a: 0.9, s: 0.6 }, // a hill in the way
]
const R = 3
const MAX_STEPS = 500

function f(x: number, z: number, B: Bump[]) {
  let y = 0.07 * (x * x + z * z)
  for (const b of B) y += b.a * Math.exp(-((x - b.x) ** 2 + (z - b.z) ** 2) / (2 * b.s * b.s))
  return y
}
function grad(x: number, z: number, B: Bump[]): [number, number] {
  let gx = 0.14 * x
  let gz = 0.14 * z
  for (const b of B) {
    const e = b.a * Math.exp(-((x - b.x) ** 2 + (z - b.z) ** 2) / (2 * b.s * b.s))
    gx += (-e * (x - b.x)) / (b.s * b.s)
    gz += (-e * (z - b.z)) / (b.s * b.s)
  }
  return [gx, gz]
}

type Opt = { name: string; color: string; p: [number, number]; v: [number, number]; m: [number, number]; s: [number, number]; t: number }
const OPTS = [
  { name: 'SGD', color: '#284678' },
  { name: 'Momentum', color: '#e25c2c' },
  { name: 'Adam', color: '#3c8a4e' },
]

function Surface({ bumps, onPick }: { bumps: Bump[]; onPick: (x: number, z: number) => void }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2 * R, 2 * R, 90, 90)
    g.rotateX(-Math.PI / 2)
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3))
    return g
  }, [])
  useEffect(() => {
    const pos = geo.attributes.position as THREE.BufferAttribute
    const col = geo.attributes.color as THREE.BufferAttribute
    const lo = new THREE.Color('#1d2c4a')
    const hi = new THREE.Color('#f4e3c3')
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const y = f(pos.getX(i), pos.getZ(i), bumps)
      pos.setY(i, y)
      c.copy(lo).lerp(hi, THREE.MathUtils.clamp((y + 1.2) / 2.6, 0, 1))
      col.setXYZ(i, c.r, c.g, c.b)
    }
    pos.needsUpdate = true
    col.needsUpdate = true
    geo.computeVertexNormals()
  }, [bumps, geo])
  return (
    <mesh
      geometry={geo}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onPick(e.point.x, e.point.z)
      }}
    >
      <meshStandardMaterial vertexColors flatShading roughness={0.9} />
    </mesh>
  )
}

function Racers({ bumps, run, lr, onDone }: { bumps: Bump[]; run: { id: number; from: [number, number] }; lr: number; onDone: (r: string) => void }) {
  const opts = useRef<Opt[]>([])
  const steps = useRef(0)
  const balls = useRef<(THREE.Mesh | null)[]>([])
  const lines = useMemo(
    () =>
      OPTS.map((o) => {
        const g = new THREE.BufferGeometry()
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_STEPS * 3), 3))
        g.setDrawRange(0, 0)
        return new THREE.Line(g, new THREE.LineBasicMaterial({ color: o.color }))
      }),
    [],
  )
  useEffect(() => {
    opts.current = OPTS.map((o) => ({ ...o, p: [...run.from] as [number, number], v: [0, 0], m: [0, 0], s: [0, 0], t: 0 }))
    steps.current = 0
    lines.forEach((l) => l.geometry.setDrawRange(0, 0))
  }, [run, lines])

  useFrame(() => {
    if (steps.current >= MAX_STEPS || !opts.current.length) return
    for (let k = 0; k < 2 && steps.current < MAX_STEPS; k++) {
      opts.current.forEach((o, i) => {
        const g = grad(o.p[0], o.p[1], bumps)
        for (let d = 0; d < 2; d++) {
          if (o.name === 'SGD') o.p[d] -= lr * g[d]
          else if (o.name === 'Momentum') {
            o.v[d] = 0.9 * o.v[d] - lr * g[d]
            o.p[d] += o.v[d]
          } else {
            o.t += d === 0 ? 1 : 0
            o.m[d] = 0.9 * o.m[d] + 0.1 * g[d]
            o.s[d] = 0.999 * o.s[d] + 0.001 * g[d] * g[d]
            const mh = o.m[d] / (1 - 0.9 ** o.t)
            const sh = o.s[d] / (1 - 0.999 ** o.t)
            o.p[d] -= (lr * 0.25 * mh) / (Math.sqrt(sh) + 1e-8)
          }
          o.p[d] = THREE.MathUtils.clamp(o.p[d], -R, R)
        }
        const y = f(o.p[0], o.p[1], bumps) + 0.06
        const attr = lines[i].geometry.attributes.position as THREE.BufferAttribute
        attr.setXYZ(steps.current, o.p[0], y, o.p[1])
        attr.needsUpdate = true
        lines[i].geometry.setDrawRange(0, steps.current + 1)
        balls.current[i]?.position.set(o.p[0], y + 0.04, o.p[1])
      })
      steps.current++
    }
    if (steps.current >= MAX_STEPS) {
      const best = [...opts.current].sort((a, b) => f(a.p[0], a.p[1], bumps) - f(b.p[0], b.p[1], bumps))[0]
      onDone(`${best.name} found the lowest spot (loss ${f(best.p[0], best.p[1], bumps).toFixed(2)}).`)
    }
  })

  return (
    <>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      {OPTS.map((o, i) => (
        <mesh key={o.name} ref={(m) => void (balls.current[i] = m)} position={[run.from[0], f(run.from[0], run.from[1], bumps) + 0.1, run.from[1]]}>
          <sphereGeometry args={[0.09, 20, 14]} />
          <meshStandardMaterial color={o.color} />
        </mesh>
      ))}
    </>
  )
}

export function SculptLoss() {
  const [wrap, visible] = useVisible<HTMLDivElement>()
  const [bumps, setBumps] = useState<Bump[]>(START_BUMPS)
  const [mode, setMode] = useState<'pit' | 'bump' | 'start'>('pit')
  const [lr, setLr] = useState(0.12)
  const [start, setStart] = useState<[number, number]>([2.3, 2.1])
  const [run, setRun] = useState({ id: 0, from: [2.3, 2.1] as [number, number] })
  const [result, setResult] = useState('Press Drop. Place bets.')

  return (
    <div ref={wrap} className="toy toy--loss">
      <div className="toy__canvas toy__canvas--wide">
        <Canvas dpr={[1, DPR()]} frameloop={visible ? 'always' : 'never'} camera={{ position: [4.8, 4.6, 5.4], fov: 40 }}>
          <color attach="background" args={['#fbfaf6']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[4, 6, 3]} intensity={1.6} />
          <Surface
            bumps={bumps}
            onPick={(x, z) => {
              if (mode === 'start') setStart([x, z])
              else setBumps((b) => [...b, { x, z, a: mode === 'pit' ? -0.8 : 0.8, s: 0.45 }])
            }}
          />
          <mesh position={[start[0], f(start[0], start[1], bumps) + 0.25, start[1]]}>
            <coneGeometry args={[0.08, 0.22, 12]} />
            <meshStandardMaterial color="#141210" />
          </mesh>
          <Racers key={run.id} bumps={bumps} run={run} lr={lr} onDone={setResult} />
          <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={1.35} />
        </Canvas>
      </div>
      <div className="toy__controls">
        <div className="toy__buttons" role="group" aria-label="What a click on the surface does">
          {(['pit', 'bump', 'start'] as const).map((m) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m === 'pit' ? 'Click digs a pit' : m === 'bump' ? 'Click raises a hill' : 'Click moves the start'}
            </button>
          ))}
        </div>
        <label className="toy__slider">
          <span>
            Learning rate <b>{lr.toFixed(2)}</b>
          </span>
          <input type="range" min={0.02} max={0.6} step={0.01} value={lr} onChange={(e) => setLr(+e.target.value)} />
        </label>
        <div className="toy__buttons">
          <button
            className="toy__go"
            onClick={() => {
              setResult('Racing…')
              setRun((r) => ({ id: r.id + 1, from: start }))
            }}
          >
            Drop the optimizers
          </button>
          <button onClick={() => setBumps(START_BUMPS)}>Flatten my crimes</button>
        </div>
        <p className="toy__legend">
          <i style={{ background: '#284678' }} /> SGD <i style={{ background: '#e25c2c' }} /> Momentum <i style={{ background: '#3c8a4e' }} /> Adam
        </p>
        <p className="toy__stats">{result}</p>
      </div>
    </div>
  )
}
