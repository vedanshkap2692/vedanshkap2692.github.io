import {
  BoxGeometry, BufferGeometry, CylinderGeometry, GLSL3, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh,
  Quaternion, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, DoubleSide,
} from 'three'
import { inkFrag, inkVert } from './shaders'

// uniforms every inked mesh shares
export const shared = { uHole: { value: new Vector3() }, uRs: { value: 0 }, uTide: { value: 0 }, uSnap: { value: 0 } }

let ids = 0
export function ink(tone = 1, spot = 0) {
  ids += 0.137
  return new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: inkVert, fragmentShader: inkFrag, side: DoubleSide,
    uniforms: { ...shared, uTone: { value: tone }, uSpot: { value: spot }, uId: { value: ids % 1 }, uPlain: { value: 0 } },
  })
}
export const mesh = (g: BufferGeometry, tone = 1, spot = 0) => new Mesh(g, ink(tone, spot))
export function put<T extends Mesh | Group>(m: T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  m.position.set(x, y, z)
  m.rotation.set(rx, ry, rz)
  return m
}
export const group = (...c: (Mesh | Group)[]) => {
  const g = new Group()
  g.add(...c)
  return g
}

const M = new Matrix4(), S = new Vector3()
export class Swarm {
  mesh: InstancedMesh
  ink: InstancedBufferAttribute
  constructor(geo: BufferGeometry, public n: number, tone = 1, spot = 0) {
    const g = geo.clone()
    this.ink = new InstancedBufferAttribute(new Float32Array(n * 3), 3)
    for (let i = 0; i < n; i++) this.ink.setXYZ(i, tone, spot, 0)
    g.setAttribute('aInk', this.ink)
    this.mesh = new InstancedMesh(g, ink(), n)
    this.mesh.frustumCulled = false
  }
  /** flat printed dots, no outlines */
  plain() {
    ;(this.mesh.material as ShaderMaterial).uniforms.uPlain.value = 1
    return this
  }
  set(i: number, p: Vector3, q: Quaternion, x: number, y = x, z = x) {
    this.mesh.setMatrixAt(i, M.compose(p, q, S.set(x, y, z)))
  }
  paint(i: number, tone: number, spot: number) {
    this.ink.setXYZ(i, tone, spot, 0)
  }
  /** outlines run between shapes: give neighbours one id and they read as a single solid */
  weld(i: number, on: boolean) {
    this.ink.setZ(i, on ? 0.5 - Math.fround(i * 0.6180339) : 0)
  }
  flush(paint = false) {
    this.mesh.instanceMatrix.needsUpdate = true
    if (paint) this.ink.needsUpdate = true
  }
}

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (x: number) => ((x = clamp(x)), x * x * (3 - 2 * x))
export const UP = new Vector3(0, 1, 0)

// ---- props, all roughly one unit across -----------------------------------
export function handset() {
  const arc = mesh(new TorusGeometry(0.62, 0.15, 14, 30, Math.PI * 0.8), 0.95, 1)
  arc.rotation.z = Math.PI * 0.1
  const cup = () => mesh(new CylinderGeometry(0.27, 0.33, 0.3, 24), 0.95, 1)
  const cap = () => mesh(new CylinderGeometry(0.25, 0.25, 0.06, 24), 0.12, 0)
  return group(arc, put(cup(), -0.62, 0.1, 0, 0, 0, 0.15), put(cup(), 0.62, 0.1, 0, 0, 0, -0.15), put(cap(), -0.59, -0.08, 0, 0, 0, 0.15), put(cap(), 0.59, -0.08, 0, 0, 0, -0.15))
}

export function football() {
  const g = group(mesh(new SphereGeometry(1, 40, 28), 1.1, 0))
  const seen = new Set<string>()
  const p = new IcosahedronGeometry(1, 0).attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = new Vector3().fromBufferAttribute(p, i)
    const k = v.toArray().map((n) => n.toFixed(2)).join()
    if (seen.has(k)) continue
    seen.add(k)
    const cap = mesh(new SphereGeometry(1.012, 5, 4, 0, Math.PI * 2, 0, 0.37), 0.08, 0)
    cap.quaternion.setFromUnitVectors(UP, v.normalize())
    g.add(cap)
  }
  return g
}

export function robot() {
  const g = group(
    mesh(new BoxGeometry(1.5, 1.15, 1.1), 1, 1),
    put(mesh(new BoxGeometry(1.2, 0.62, 0.1), 0.1), 0, 0.1, 0.56),
    put(mesh(new BoxGeometry(0.62, 0.1, 0.1), 0.1), 0, -0.4, 0.56),
    put(mesh(new CylinderGeometry(0.045, 0.045, 0.45, 8), 0.3), 0, 0.78, 0),
    put(mesh(new SphereGeometry(0.15, 18, 14), 1), 0, 1.06, 0),
    put(mesh(new CylinderGeometry(0.24, 0.24, 0.2, 18), 0.6), -0.85, 0, 0, 0, 0, Math.PI / 2),
    put(mesh(new CylinderGeometry(0.24, 0.24, 0.2, 18), 0.6), 0.85, 0, 0, 0, 0, Math.PI / 2),
    put(mesh(new CylinderGeometry(0.2, 0.3, 0.25, 18), 0.35), 0, -0.68, 0),
  )
  const eyes = [-0.28, 0.28].map((x) => put(mesh(new CylinderGeometry(0.15, 0.15, 0.06, 20), 1.2), x, 0.1, 0.62, Math.PI / 2))
  g.add(...eyes)
  g.userData.eyes = eyes
  return g
}

export function sheets() {
  const g = new Group()
  for (let i = 0; i < 7; i++) g.add(put(mesh(new BoxGeometry(1, 0.09, 1.3), i === 6 ? 1.1 : 1, i % 3 === 1 ? 1 : 0), 0, i * 0.12 - 0.36, 0, 0, Math.sin(i * 7) * 0.25))
  return g
}
export function priceCard() {
  const g = group(mesh(new BoxGeometry(0.95, 1.35, 0.06), 1.1))
  for (let i = 0; i < 4; i++) g.add(put(mesh(new BoxGeometry(i === 0 ? 0.7 : 0.55, i === 0 ? 0.24 : 0.09, 0.03), i === 0 ? 1 : 0.1, i === 0 ? 1 : 0), i === 0 ? 0 : -0.07, 0.42 - i * 0.26, 0.05))
  return g
}
export function web() {
  const g = new Group()
  const pts = [[0, 0, 0], [0.7, 0.4, 0.1], [-0.6, 0.5, 0.2], [0.2, -0.75, 0], [-0.65, -0.35, -0.3], [0.55, -0.3, 0.5]].map((a) => new Vector3(...a))
  pts.forEach((p, i) => g.add(put(mesh(new SphereGeometry(i ? 0.17 : 0.26, 18, 14), 1, i % 2 ? 0 : 1), p.x, p.y, p.z)))
  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 4]]) g.add(link(pts[a], pts[b], 0.03))
  return g
}
export function link(a: Vector3, b: Vector3, r: number) {
  const m = mesh(new CylinderGeometry(r, r, a.distanceTo(b), 6), 0.1)
  m.position.copy(a).lerp(b, 0.5)
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize())
  return m
}
export function planet() {
  return group(mesh(new SphereGeometry(0.72, 30, 22), 1, 1), put(mesh(new TorusGeometry(1.05, 0.05, 8, 48), 0.1), 0, 0, 0, 1.25, 0.2))
}
