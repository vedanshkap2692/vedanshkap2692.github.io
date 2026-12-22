import { Box3, Group, Mesh, Vector3 } from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import glyphs from '../glyphs.json'
import type { Engine, View, World } from '../engine'
import { clamp, football, group, handset, ink, planet, priceCard, robot, sheets, shared, web } from '../kit'
import * as snd from '../sound'

// The name, six projects and a football, in orbit around a hungry black hole.
// Hold: everything falls in (Paczynski-Wiita potential, so it plunges the way
// it would near a real one). Let go: Big Bang, and the next universe is
// printed in a different ink.

const INKS = ['#ffe100', '#ff5fa2', '#00d4ff', '#9dff00', '#ff7a1a', '#b18cff']

interface Body { obj: Group | Mesh; pos: Vector3; vel: Vector3; rot: Vector3; spin: Vector3; size: number; eaten: boolean; free: number; target: (t: number, out: Vector3) => Vector3; rest: (t: number) => number; project?: string }

const a = new Vector3(), d = new Vector3(), k = new Vector3()

export interface Home extends World {
  universe: number
  hovered: string | null
  highlight: string | null
  onEat?: (c: number, x: number, y: number) => void
  onBang?: (n: number) => void
  onPick?: (id: string) => void
  onHoverBody?: (id: string | null) => void
}

export function makeHome(): Home {
  const g = new Group()
  const bodies: Body[] = []
  const home = new Vector3(3.4, 1.1, -1)
  let base = 1, c = 0, state: 'calm' | 'pull' | 'collapse' = 'calm', timer = 0, sinceBang = 0, letterScale = 1
  const rows = ['VEDANSH', 'KAPOOR']
  const font = new FontLoader().parse(glyphs as never)

  const letters: { b: Body; row: number; x: number; w: number }[] = []
  rows.forEach((word, row) => {
    let x = 0
    for (const ch of word) {
      const geo = new TextGeometry(ch, { font, size: 1, depth: 0.42, curveSegments: 5, bevelEnabled: false })
      geo.computeBoundingBox()
      const bb = geo.boundingBox as Box3
      const w = bb.max.x - bb.min.x
      geo.translate(-(bb.min.x + w / 2), -(bb.min.y + bb.max.y) / 2, -0.21)
      const b = body(new Mesh(geo, [ink(0.09), ink(3)]), 1)
      letters.push({ b, row, x: x + w / 2, w })
      x += w + 0.055
    }
  })
  const width = Math.max(...letters.map((l) => l.x + l.w / 2))
  const capH = 0.78

  const props: [string, Group][] = [['rapidvoice', handset()], ['rapidingest', priceCard()], ['document-ai', sheets()], ['tracex', web()], ['below-four-bits', robot()], ['geostocks', planet()]]
  props.forEach(([id, o], i) => {
    const b = body(o, 0.44)
    b.project = id
    const ph = (i / 6) * Math.PI * 2
    b.target = (t, out) => {
      // a precessing ellipse: Mercury's trick, exaggerated
      const th = ph + t * 0.16, r = (3.5 + 0.5 * Math.cos(th * 2 - t * 0.05 + i)) * base
      out.set(Math.cos(th) * r * 1.12, Math.sin(th) * r * 0.62 + Math.cos(th) * 0.3, Math.sin(th + 0.6) * r * 0.75)
      if (me.highlight === id) out.multiplyScalar(0.9).add(a.set(-0.6, 0, 3.2))
      return out.add(home)
    }
    b.rest = (t) => t * 0.45 + i
  })
  const ball = body(football(), 0.36)
  ball.target = (t, out) => out.set(Math.cos(-t * 0.3) * 2.9 * base, Math.sin(-t * 0.3) * 1.6 * base + 0.6, 2.2).add(home)
  ball.rest = (t) => t * 0.8

  function body(obj: Group | Mesh, size: number): Body {
    const b: Body = { obj, pos: new Vector3(), vel: new Vector3(), rot: new Vector3(), spin: new Vector3(), size, eaten: false, free: 0, target: (_, o) => o, rest: () => 0 }
    g.add(group(obj as Mesh))
    obj.userData.body = b
    bodies.push(b)
    return b
  }

  function bang(e: Engine, first = false) {
    state = 'calm'
    c = 0
    sinceBang = 0
    if (!first) {
      me.universe++
      e.spot = INKS[me.universe % INKS.length]
    }
    for (const b of bodies) {
      b.eaten = false
      b.pos.copy(home)
      b.target(e.t, a).sub(home).normalize()
      b.vel.set(a.x + (Math.random() - 0.5) * 0.9, a.y + (Math.random() - 0.5) * 0.9, a.z + Math.random() * 0.9).multiplyScalar(16 + Math.random() * 16)
      b.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(26)
      b.free = 0.16 + Math.random() * 0.24
    }
    e.impact(1.5)
    snd.boom(1)
    me.onBang?.(me.universe)
  }

  const me: Home = {
    group: g, spot: INKS[0], grid: 0.55, sky: 1, universe: 1, hovered: null, highlight: null,
    cam: { pos: new Vector3(0, 0.6, 14), look: new Vector3(0, 0, 0), fov: 36 },
    layout(v: View) {
      const H = 2 * 14 * Math.tan((18 * Math.PI) / 180), W = H * v.aspect
      const z = 1.4, near = (14 - z) / 14
      let left: number, top: number
      if (v.phone) {
        // sit the name right on top of the page's text block
        letterScale = (W * near * 0.9) / width
        left = (-W * near * 0.9) / 2
        const text = v.h > 700 ? 335 : 290, row = (capH + 0.14) * letterScale
        const at = (px: number, n: number) => (0.5 - px / v.h) * H * n + 0.05
        top = at(v.h - text, near) + row * 1.55
        base = clamp((v.h - text) / 380, 0.5, 1) * 0.55
        home.set(0.1, at((v.h - text) * 0.4, 15 / 14), -1)
      } else {
        base = clamp(W / 16.2, 0.62, 1.05)
        home.set(W * 0.235, 0.95, -1)
        letterScale = Math.min((W * near * 0.6) / width, 1.75)
        left = -W * near * 0.5 + W * 0.035
        top = 1.75
      }
      for (const { b, row, x } of letters) {
        const y = top - row * (capH + 0.14) * letterScale
        b.size = letterScale
        b.target = (_, o) => o.set(left + x * letterScale, y, z)
      }
    },
    enter(e) {
      e.spot = INKS[me.universe % INKS.length === 0 ? 0 : (me.universe - 1) % INKS.length]
      e.hole.pos.copy(home)
      bang(e, true)
    },
    leave(e) {
      shared.uTide.value = 0
      snd.charge(0)
      e.held = false
      state = 'calm'
      c = 0
      me.onEat?.(0, 0, 0)
    },
    update(dt, t, e) {
      sinceBang += dt
      if (state === 'calm' && e.held && sinceBang > 0.7) state = 'pull'
      if (state === 'pull') {
        c = clamp(c + (e.held ? dt / 1.5 : -dt * 3))
        timer += e.held ? dt : 0
        if (!e.held && c > 0.3) { state = 'collapse'; timer = 0 } // let go: bang
        else if (c <= 0) { state = 'calm'; timer = 0 }
        else if (timer > 3.4) { state = 'collapse'; timer = 0 }
        snd.charge(state === 'pull' ? c : 0)
      } else if (state === 'collapse') {
        timer += dt
        if (timer > 0.24) { timer = 0; bang(e) }
      }
      const grow = clamp(sinceBang / 0.6)
      const collapse = state === 'collapse' ? 1 - clamp(timer / 0.2) : 1
      const wob = state === 'pull' ? 1 + c * 0.75 : 1
      e.hole.pos.copy(home)
      e.hole.rs = base * wob * collapse * (1 - Math.pow(1 - grow, 3)) + 0.0001
      e.hole.disk = clamp((sinceBang - 0.15) / 0.8) * (1 - c * 0.25)
      shared.uTide.value = state === 'calm' ? 0.55 : 0.55 + c * 2.4
      if (state === 'pull') { e.shake = Math.max(e.shake, c * 0.55); e.speed = Math.max(e.speed, c * 0.75) }

      const uv = e.toUv(home)
      me.onEat?.(state === 'collapse' ? 1.6 : state === 'pull' ? c + Math.max(0, timer - 1.5) * 0.4 : 0, uv.x, 1 - uv.y)

      const GM = 320 * c * c
      for (const b of bodies) {
        b.free = Math.max(0, b.free - dt)
        const hold = state === 'calm' && b.free <= 0 ? 1 : state === 'pull' ? clamp(1 - c * 4) : 0
        b.target(t, a)
        d.copy(home).sub(b.pos)
        const r = d.length(), rs = e.hole.rs
        if (state !== 'calm' && !b.eaten) {
          const f = Math.min(GM / Math.pow(Math.max(r - rs, 0.25), 2), 260) + GM * 0.045
          d.multiplyScalar(1 / Math.max(r, 0.01))
          b.vel.addScaledVector(d, f * dt)
          b.vel.addScaledVector(k.crossVectors(e.diskN, d), -f * 0.34 * dt) // frame dragging, loosely
          b.spin.addScaledVector(k, dt * 5 * c)
          if (r < rs * 1.15 && c > 0.15) { b.eaten = true; snd.thunk(0.5 + Math.random()) }
        }
        if (hold > 0) {
          const K = 46 * hold
          b.vel.addScaledVector(d.copy(a).sub(b.pos), K * dt)
          b.vel.multiplyScalar(Math.exp(-dt * 6.4 * hold))
          b.spin.multiplyScalar(Math.exp(-dt * 6))
          b.rot.multiplyScalar(Math.exp(-dt * 7))
        }
        b.pos.addScaledVector(b.vel, dt)
        b.rot.addScaledVector(b.spin, dt)
        const o = b.obj.parent!
        o.visible = !b.eaten
        o.position.copy(b.pos)
        const pop = b.project && (me.hovered === b.project || me.highlight === b.project) ? 1.55 : 1
        const s = b.size * (b === ball || b.project ? Math.max(base, 0.7) * pop : 1)
        o.scale.setScalar(o.scale.x + (s - o.scale.x) * Math.min(1, dt * 12))
        o.rotation.set(b.rot.x, b.rot.y, b.rot.z)
        b.obj.rotation.y = b.rest(t)
      }
      if (e.held || state !== 'calm') return
      const id = pick(e)?.project ?? null
      if (id !== me.hovered) { me.hovered = id; me.onHoverBody?.(id) }
    },
    tap(_, e) {
      const b = pick(e)
      if (!b || state !== 'calm') return false
      if (b.project) { me.onPick?.(b.project); return true }
      // kick it at the hole and let gravity decide
      const dir = e.cast().ray.direction
      b.vel.addScaledVector(dir, b === ball ? 18 : 9).add(a.set(Math.random() * 6 - 3, 9, 0))
      b.spin.set(-18, 9, 6)
      b.free = b === ball ? 1.1 : 0.35
      snd.thunk(1.3)
      e.shake = 0.5
      return true
    },
  }
  function pick(e: Engine) {
    const hit = e.cast().intersectObjects(g.children, true)[0]
    let o = hit?.object as { parent: any; userData: any } | null | undefined
    while (o && !o.userData.body) o = o.parent
    return o ? (o.userData.body as Body) : null
  }
  return me
}
