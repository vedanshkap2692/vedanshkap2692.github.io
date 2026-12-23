import { BoxGeometry, Group, Quaternion, SphereGeometry, Vector3 } from 'three'
import type { Story } from '../../content/work'
import type { World } from '../engine'
import { clamp, rng, smooth, Swarm, UP } from '../kit'
import * as snd from '../sound'
import { ICONS } from './icons'

// The case study. One swarm of cubes is every picture in it: the number that
// says how big the problem is, then the system itself with data running through
// it, then the results, and finally lunch for the black hole. Scroll sets `p`.
//   p 0 number | 1 whole system | 2..S+1 one stage each | S+2 from above | S+3 results | S+4 eaten

export interface Label { text: string; x: number; y: number; kind: 'node' | 'value' | 'bar'; hot: boolean }
export interface Rig extends World { p: number; show(s: Story, spot: string): void; onLabels?: (l: Label[]) => void }

const N = 1150, GAP = 5, FAR = 24
const v = new Vector3(), w = new Vector3(), q = new Quaternion(), ID = new Quaternion(), AX = new Vector3()
type Shape = { p: Float32Array; s: Float32Array; spot: Float32Array; tag: Int16Array }
const blank = (): Shape => ({ p: new Float32Array(N * 3), s: new Float32Array(N), spot: new Float32Array(N), tag: new Int16Array(N).fill(-1) })

export function makeRig(): Rig {
  const g = new Group(), R = rng(77)
  const cubes = new Swarm(new BoxGeometry(1, 1, 1), N), packets = new Swarm(new SphereGeometry(1, 12, 9), 36, 1, 1)
  g.add(cubes.mesh, packets.mesh)
  const seed = Array.from({ length: N }, () => ({ d: R(), a: R() * 6.283, r: R(), ax: new Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), k: R() * 2 - 1 }))
  let story: Story | null = null, phone = false, S = 1, now = 0, last = -1
  let word = blank(), system = blank(), result = blank()
  let tops: { x: number; y: number }[] = []
  const node = (i: number, out: Vector3) => out.set(i * GAP, 0, Math.sin(i * 1.7) * 1.5)
  const cam = { pos: new Vector3(0, 1, 13), look: new Vector3(), fov: 38 }

  const letters = (text: string, at: number): Shape => {
    const o = blank(), c = document.createElement('canvas'), rows = 17, x = c.getContext('2d', { willReadFrequently: true })!
    const font = `400 ${rows * 1.32}px "Dela Gothic One", Impact, sans-serif`
    x.font = font
    const cols = Math.ceil(x.measureText(text).width) + 2
    c.width = cols; c.height = rows + 6
    x.font = font; x.textBaseline = 'alphabetic'; x.fillText(text, 1, rows + 2)
    const px = x.getImageData(0, 0, cols, c.height).data, cell = Math.min(phone ? 0.21 : 0.27, (phone ? 5.6 : 8.4) / cols)
    let n = 0
    for (let j = 0; j < c.height; j++) for (let i = 0; i < cols; i++)
      if (px[(j * cols + i) * 4 + 3] > 120 && n < N) {
        o.p.set([at + (i - cols / 2) * cell, (c.height / 2 - j) * cell, 0], n * 3)
        o.s[n] = cell * 1.01; o.tag[n] = 0; o.spot[n++] = 1
      }
    for (let i = n; i < N; i++) { // the rest circle it
      const a = seed[i].a, r = 5.2 + seed[i].r * 2.4
      o.p.set([at + Math.cos(a) * r, Math.sin(a * 2 + 1) * 0.7 - 0.3 + seed[i].k * 0.4, Math.sin(a) * r], i * 3)
      o.s[i] = 0.05 + seed[i].r * 0.1
    }
    return o
  }

  function build() {
    if (!story) return
    S = story.stages.length
    word = letters(story.word, -FAR)
    system = blank()
    let n = 0
    const c = 0.27
    story.stages.forEach((st, k) => {
      node(k, v)
      ICONS[st.icon].forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch === '.') return
        for (let z = 0; z < 2 && n < N; z++) {
          system.p.set([v.x + (i - 5) * c, v.y + (5 - j) * c + 0.25, v.z + (0.5 - z) * c], n * 3)
          system.s[n] = c * 0.95; system.spot[n] = ch === 'o' ? 1 : 0; system.tag[n++] = k
        }
      }))
    })
    const from = n
    for (; n < N; n++) { // the belt everything rides on
      const u = ((n - from) / (N - from)) * (S - 1 + 1.4) - 0.7, a = Math.floor(clamp(u, 0, S - 1.001)), rail = (n % 4) - 1.5
      node(a, v).lerp(node(a + 1, w), u - a)
      system.p.set([v.x, -1.78, v.z + rail * 0.42], n * 3)
      system.s[n] = 0.24
    }
    const at = S * GAP + FAR
    tops = []
    if (story.bars.length) {
      result = blank()
      n = 0
      const B = story.bars.length, wide = (phone ? 5 : 8) / B, bc = Math.min(0.46, wide / 5.6), base = phone ? -0.6 : -2.2, high = phone ? 2.6 : 5
      story.bars.forEach((b, k) => {
        const x = at + (k - (B - 1) / 2) * wide, rows = Math.max(1, Math.round((b.v * high) / bc))
        tops.push({ x, y: base + rows * bc })
        for (let r = 0; r < rows; r++) for (let i = 0; i < 4; i++) for (let z = 0; z < 2 && n < N; z++) {
          result.p.set([x + (i - 1.5) * bc, base + (r + 0.5) * bc, (z - 0.5) * bc], n * 3)
          result.s[n] = bc * 0.95; result.spot[n] = b.hot ? 1 : 0; result.tag[n++] = k
        }
      })
      for (; n < N; n++) {
        const a = seed[n].a, r = 5.4 + Math.sqrt(seed[n].r) * 4
        result.p.set([at + Math.cos(a) * r, base - 0.15, Math.sin(a) * r], n * 3)
        result.s[n] = 0.07 + seed[n].d * 0.12
      }
    } else result = letters(story.prize ?? '', at)
  }

  const shot = (i: number, pos: Vector3, at: Vector3, t: number) => {
    if (i <= 0) { pos.set(0.6, 1.4, 12.5); at.set(-FAR, 0, 0) }
    else if (i === 1) { pos.set(-12, 6, phone ? 12 : 9.5); at.set(phone ? 9 : 6.6, -0.2, 0) }
    else if (i <= S + 1) { node(i - 2, at); at.y = 0.25; pos.set(i % 2 ? 2.8 : -2.8, 1.8, 8.7) }
    else if (i === S + 2) { at.set((S - 1) * GAP * 0.5, 0, 0); pos.set(Math.sin(t * 0.13) * 7, 15, 15) }
    else { at.set(S * GAP + FAR, 0.4, 0); pos.set(i === S + 3 ? -1.4 : 0, i === S + 3 ? 2 : 1.6, i === S + 3 ? 13 : 14) }
  }
  const pa = new Vector3(), pb = new Vector3(), la = new Vector3(), lb = new Vector3()

  const me: Rig = {
    group: g, spot: '#ffe100', aside: true, grid: 0.4, sky: 0.6, cam, p: 0,
    show(s, spot) {
      me.spot = spot
      if (s === story) return
      story = s
      build()
      void document.fonts.load('400 24px "Dela Gothic One"', '0').then(() => story === s && build())
    },
    layout(view) { if (phone !== view.phone) { phone = view.phone; build() } },
    enter(e) { now = me.p; e.hole.disk = 0.7; last = -1 },
    leave() { me.onLabels?.([]) },
    tap(_, e) { e.shake = 0.5; snd.thunk(); return true },
    update(dt, t, e) {
      now += (me.p - now) * (1 - Math.exp(-dt * 6))
      const i = Math.floor(now), k = smooth((now - i - 0.12) / 0.76)
      shot(i, pa, la, t); shot(i + 1, pb, lb, t)
      cam.pos.lerpVectors(pa, pb, k)
      g.position.lerpVectors(la, lb, k).negate()
      const near = Math.round(now)
      if (near !== last) { if (last >= 0) snd.thunk(0.8 + near * 0.08); last = near }

      // which two pictures are we between
      const toSys = clamp(now), toRes = clamp(now - S - 2), eat = clamp((now - S - 3.12) * 1.3)
      const a = toRes > 0 ? system : word, b = toRes > 0 ? result : system, mix = toRes > 0 ? toRes : toSys
      const stage = near >= 2 && near <= S + 1 ? near - 2 : -1
      const end = S * GAP + FAR
      e.hole.pos.set(end, 0.4, 0).add(g.position)
      e.hole.rs = eat * (phone ? 0.75 : 1)
      for (let n = 0; n < N; n++) {
        const s = seed[n], m = smooth(clamp(mix * 1.7 - s.d * 0.7)), air = Math.sin(m * Math.PI), j = n * 3
        v.set(a.p[j], a.p[j + 1], a.p[j + 2]).lerp(w.set(b.p[j], b.p[j + 1], b.p[j + 2]), m)
        v.y += air * s.k * 4.5; v.z += air * (s.r - 0.3) * 6
        let size = a.s[n] + (b.s[n] - a.s[n]) * m, spot = (m > 0.5 ? b : a).spot[n], tone = 1.05
        const tag = toRes > 0.5 ? -1 : system.tag[n]
        if (m > 0.5 && tag >= 0 && toRes < 0.5) {
          if (tag === stage) { v.y += 0.13 * Math.sin(t * 5 - v.x * 1.6); tone = spot ? 1 : 0.12 }
          else if (stage >= 0) spot = 0
        } else if (!spot) tone = size < 0.2 && m < 0.5 ? 0.1 : 1.15
        if (m > 0.5 && tag < 0 && toRes < 0.5) tone = 0.3
        q.copy(ID)
        if (air > 0.01) q.setFromAxisAngle(s.ax, air * 5 * s.k)
        if (eat > 0) {
          const f = smooth(clamp(eat * 1.9 - s.d * 0.9)), an = f * f * 8
          AX.set(end, 0.4, 0)
          v.sub(AX).multiplyScalar(1 - f).applyAxisAngle(UP, an).add(AX)
          size *= f >= 0.98 ? 0 : 1 - f * 0.6
          if (f > 0) q.setFromAxisAngle(s.ax, f * 9)
        }
        const solid = eat === 0 && (m < 0.01 ? a : b).tag[n] === 0 && (m < 0.01 ? a === word : m > 0.97 && toRes > 0 && !story?.bars.length)
        cubes.set(n, v, q, size, size, solid ? size * 3.4 : size)
        cubes.paint(n, tone, spot)
        cubes.weld(n, solid)
      }
      cubes.flush(true)

      const flow = smooth(clamp((now - 0.6) * 2.5)) * (1 - clamp(toRes * 3))
      for (let n = 0; n < 36; n++) {
        const u = ((n / 36 + t * 0.045) % 1) * (S - 1 + 1.2) - 0.6, c = Math.floor(clamp(u, 0, S - 1.001))
        node(c, v).lerp(node(c + 1, w), u - c)
        v.y = -1.42 + Math.abs(Math.sin(t * 5 + n * 1.9)) * 0.16
        packets.set(n, v, ID, 0.17 * flow + 0.0001)
      }
      packets.flush()

      if (!me.onLabels || !story) return
      const out: Label[] = []
      const add = (x: number, y: number, z: number, text: string, kind: Label['kind'], hot: boolean) => {
        v.set(x, y, z).add(g.position).project(e.cam)
        if (v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.95) out.push({ text, x: v.x * 0.5 + 0.5, y: 0.5 - v.y * 0.5, kind, hot })
      }
      if (now > 0.8 && toRes < 0.15) story.stages.forEach((st, n) => { if (stage < 0 || n === stage) { node(n, w); add(w.x, 2.3, w.z, st.name, 'node', n === stage) } })
      if (toRes > 0.85 && eat < 0.1) story.bars.forEach((x, n) => { add(tops[n].x, tops[n].y + 0.55, 0, x.show, 'value', !!x.hot); add(tops[n].x, phone ? -1.15 : -2.8, 0, x.label, 'bar', !!x.hot) })
      me.onLabels(out)
    },
  }
  return me
}
