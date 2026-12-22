import { BoxGeometry, CylinderGeometry, Group, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three'
import type { Engine, World } from '../engine'
import { clamp, football, group, handset, mesh, put, rng, robot, shared, smooth, Swarm, UP } from '../kit'
import * as snd from '../sound'
import land from '../land.json'

const v = new Vector3(), q = new Quaternion(), v2 = new Vector3(), q2 = new Quaternion(), ID = new Quaternion()
const shot = (x: number, y: number, z: number, fov = 36, ly = 0) => ({ pos: new Vector3(x, y, z), look: new Vector3(0, ly, 0), fov })

// ---- RapidVoice: a phone standing in a sea of its own sound ---------------
export function voice(): World {
  const g = new Group()
  const N = 44, cell = 0.36
  const cells: { x: number; z: number; r: number; band: number }[] = []
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = (i - N / 2 + 0.5) * cell, z = (j - N / 2 + 0.5) * cell, r = Math.hypot(x, z)
      if (r < N * cell * 0.5) cells.push({ x, z, r, band: Math.min(31, Math.floor((Math.abs(Math.atan2(x, z)) / Math.PI) * 32)) })
    }
  const bars = new Swarm(new BoxGeometry(1, 1, 1), cells.length)
  const phone = handset()
  phone.scale.setScalar(1.75)
  g.add(bars.mesh, phone)
  const H = 90, hist = Array.from({ length: H }, () => new Float32Array(32))
  let head = 0, acc = 0
  const now = new Float32Array(32)
  return {
    group: g, spot: '#ffe100', aside: true, cam: shot(0, 5.6, 11.5, 36, 0.5),
    leave: () => snd.stopCall(),
    update(dt, t) {
      let level = snd.callLevels(now)
      const live = level >= 0
      if (!live) {
        // ringing: brr-brr ... brr-brr
        const p = t % 2.6, on = p < 0.45 || (p > 0.7 && p < 1.15)
        level = on ? 0.55 : 0
        for (let i = 0; i < 32; i++) now[i] = on ? 0.35 + 0.35 * Math.abs(Math.sin(t * 34 + i * 0.7)) : 0
      }
      for (acc += dt; acc > 1 / 48; acc -= 1 / 48) {
        head = (head + 1) % H
        hist[head].set(now)
      }
      cells.forEach((c, i) => {
        const a = hist[(head - Math.floor(c.r * 8) + H * 2) % H][c.band]
        const h = 0.05 + Math.pow(a, 1.6) * 2.7 * Math.exp(-c.r * 0.17)
        bars.set(i, v.set(c.x, h / 2 - 1.2, c.z), ID, cell * 0.76, h, cell * 0.76)
        bars.paint(i, h > 0.16 ? 0.95 : 1.1, h > 0.3 ? 1 : 0)
      })
      bars.flush(true)
      phone.position.set(0, 1.9 + Math.sin(t * 1.3) * 0.12 + level * 0.3, 0)
      phone.rotation.set(0.35, Math.sin(t * 0.5) * 0.5, Math.sin(t * (live ? 9 : 52)) * level * (live ? 0.3 : 0.2) - 0.25)
    },
  }
}

// ---- RapidIngest: a blizzard of price cards, one gate, perfect rows --------
export function ingest(): World {
  const g = new Group(), N = 198, R = rng(4)
  const card = new Swarm(new BoxGeometry(0.72, 1, 0.05), N)
  const strips = new Swarm(new BoxGeometry(0.5, 0.17, 0.03), N, 0.1)
  const lines = new Swarm(new BoxGeometry(0.42, 0.07, 0.03), N * 2, 0.1)
  const gate = group(mesh(new TorusGeometry(3.7, 0.2, 4, 4), 0.1))
  gate.children[0].rotation.z = Math.PI / 4
  gate.rotation.y = Math.PI / 2
  g.add(card.mesh, strips.mesh, lines.mesh, gate)
  g.rotation.y = -0.5
  const seed = Array.from({ length: N }, (_, i) => ({ u: i / N, y: R() * 7 - 3.5, z: R() * 8 - 4, ax: new Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), s: R() * 5 + 2, bad: R() < 0.17, lane: i % 6 }))
  let clock = 0, rush = 0, lastThunk = 0
  return {
    group: g, spot: '#00e07a', aside: true, cam: shot(0, 1.6, 13.5, 38), grid: 0.35,
    tap() { rush = 1; snd.whoosh(); return true },
    update(dt, t, e) {
      rush = Math.max(0, rush - dt * 0.45)
      clock += dt * (0.05 + rush * 0.42)
      if (rush > 0.1) { e.speed = Math.max(e.speed, rush * 0.45); if (t - lastThunk > 0.09) { lastThunk = t; snd.thunk(1 + Math.random()) } }
      seed.forEach((s, i) => {
        const w = (s.u + clock) % 1, x = (w - 0.5) * 19
        const mess = smooth(clamp(-x / 6.5)), after = clamp(x / 1.2)
        v.set(x, (s.lane - 2.5) * 0.84 * (1 - mess) + s.y * mess, s.z * mess + Math.sin(t * 1.4 + i) * 0.35 * mess)
        q.setFromAxisAngle(s.ax, (t * s.s * 0.5 + i) * smooth(mess * 1.6)).multiply(q2.setFromAxisAngle(UP, 0.0))
        let tone = 1.1, spot = 0, k = 0.7 + mess * 0.35
        if (x > 0) {
          if (s.bad) { // punched out of the line
            const f = x / 9.5
            v.y += f * 17 * (s.lane > 2 ? 1 : -1); v.z += f * 11
            q.setFromAxisAngle(s.ax, f * 26); tone = 0.12
            k = 1.15
          } else spot = 1
        }
        if (Math.abs(x) < 0.5) k *= 1 + 0.3 * (1 - Math.abs(x) * 2)
        const edge = clamp((0.5 - Math.abs(w - 0.5)) * 16)
        k *= edge
        card.set(i, v, q, k); card.paint(i, tone, spot * after > 0.1 ? 1 : 0)
        strips.set(i, v2.set(0, 0.27, 0.035).multiplyScalar(k).applyQuaternion(q).add(v), q, k)
        for (let j = 0; j < 2; j++) lines.set(i * 2 + j, v2.set(-0.04, -0.02 - j * 0.2, 0.035).multiplyScalar(k).applyQuaternion(q).add(v), q, k)
      })
      card.flush(true); strips.flush(); lines.flush()
      const s = 1 + rush * 0.12 * Math.abs(Math.sin(t * 30))
      gate.scale.setScalar(s)
    },
  }
}

// ---- Document AI: 43 hours of paperwork, meet a small black hole -----------
export function paper(): World {
  const g = new Group(), N = 230, R = rng(9)
  const sheet = new Swarm(new BoxGeometry(1.25, 0.115, 0.92), N, 1.1)
  g.add(sheet.mesh)
  const stacks = [[-1.9, 0.2], [-0.55, 1.1], [0.95, 0.5], [2.25, -0.3], [0.2, -0.9]]
  const height = [0, 0, 0, 0, 0]
  const S = Array.from({ length: N }, (_, i) => {
    const c = i % 5, y = -3.2 + height[c]++ * 0.128
    return { home: new Vector3(stacks[c][0] + (R() - 0.5) * 0.14, y, stacks[c][1] + (R() - 0.5) * 0.14), rot: (R() - 0.5) * 0.35, spot: R() < 0.13 ? 1 : 0, ax: new Vector3(R() - 0.5, R(), R() - 0.5).normalize(), jit: R() }
  })
  const at = new Float32Array(N).fill(-1)
  const hole = new Vector3(0.4, 3.0, 0)
  let gone = 0, acc = 0, fall = 1, hungry = 0
  return {
    group: g, spot: '#00c8ff', aside: true, cam: shot(0, 1, 14, 38, 0.2), grid: 0.5, sky: 1,
    enter: (e) => { at.fill(-1); gone = 0; fall = 0; e.hole.pos.copy(hole); e.hole.disk = 0.5 },
    leave: () => { shared.uTide.value = 0; snd.charge(0) },
    tap() { hungry = 1.6; snd.thunk(0.6); return true },
    update(dt, t, e) {
      hungry = Math.max(0, hungry - dt)
      const eager = e.held || hungry > 0 ? 1 : 0
      fall += dt
      e.hole.pos.copy(hole)
      const want = 0.42 + eager * 0.25 + (gone / N) * 0.22
      e.hole.rs += (want - e.hole.rs) * Math.min(1, dt * 5)
      shared.uTide.value = 0.8 + eager
      snd.charge(e.held && gone < N ? 0.35 + (gone / N) * 0.5 : 0)
      if (eager) { e.shake = Math.max(e.shake, 0.3); e.speed = Math.max(e.speed, 0.4) }
      if (fall > 1.3) for (acc += dt * (eager ? 130 : 17); acc > 1 && gone < N; acc--) at[N - 1 - gone++] = t
      let busy = false
      S.forEach((s, i) => {
        if (at[i] < 0) {
          const drop = Math.pow(clamp(1 - (fall - (i / N) * 0.8) * 2.2), 2)
          sheet.set(i, v.copy(s.home).setY(s.home.y + drop * 13), q.setFromAxisAngle(UP, s.rot), 1)
        } else {
          const p = clamp((t - at[i]) / (1.15 + s.jit * 0.6)), f = p * p
          if (p < 1) busy = true
          const an = f * f * 9 + s.jit * 0.6, r = (1 - f)
          v.copy(s.home).sub(hole).multiplyScalar(r).applyAxisAngle(e.diskN, an).add(hole)
          v.y += Math.sin(p * Math.PI) * 0.5 * s.jit
          sheet.set(i, v, q.setFromAxisAngle(s.ax, p * 9), 1 - f * 0.72 - (p >= 1 ? 1 : 0))
        }
        sheet.paint(i, 1.1, s.spot)
      })
      sheet.flush(true)
      if (gone >= N && !busy && fall > 3) { // done. Monday arrives.
        e.impact(1.1); snd.boom(0.8); at.fill(-1); gone = 0; fall = 0
      }
    },
  }
}

// ---- TraceX: money in circles, until someone looks -------------------------
export function money(): World {
  const g = new Group(), R = rng(21), N = 130, RING = 8
  const P: Vector3[] = []
  for (let i = 0; i < N; i++) {
    if (i < RING) { const a = (i / RING) * Math.PI * 2; P.push(new Vector3(Math.cos(a) * 2.1, Math.sin(a) * 2.1, Math.sin(a * 2) * 0.5)) }
    else { const y = 1 - 2 * R(), a = R() * 6.283, s = Math.sqrt(1 - y * y), r = 2.3 + R() * 2.1; P.push(new Vector3(Math.cos(a) * s, y, Math.sin(a) * s).multiplyScalar(r)) }
  }
  const E: [number, number, number][] = []
  for (let i = 0; i < RING; i++) E.push([i, (i + 1) % RING, 1])
  for (let i = RING; i < N; i++) {
    const near = P.map((p, j) => [j, p.distanceTo(P[i])]).filter((x) => x[0] !== i).sort((x, y) => x[1] - y[1])
    E.push([i, near[0][0], 0], [i, near[1 + Math.floor(R() * 3)][0], 0])
  }
  const nodes = new Swarm(new SphereGeometry(1, 16, 12), N)
  const wires = new Swarm(new CylinderGeometry(1, 1, 1, 6), E.length, 0.1)
  const coins = new Swarm(new CylinderGeometry(1, 1, 0.35, 14), E.length * 2)
  g.add(nodes.mesh, wires.mesh, coins.mesh)
  const size = P.map((_, i) => (i < RING ? 0.2 : 0.1 + R() * 0.13))
  let caught = 0, target = 0, age = 0, turn = 0
  const bust = (e: Engine) => { target = target ? 0 : 1; if (target) { e.impact(1); snd.boom(0.7) } else snd.thunk() }
  let auto = false
  return {
    group: g, spot: '#ff2d46', aside: true, cam: shot(0, 0.4, 13, 38), sky: 0.5,
    enter() { age = 0; auto = false; target = caught = 0 },
    tap(_, e) { auto = true; bust(e); return true },
    update(dt, t, e) {
      age += dt
      if (!auto && age > 2.6) { auto = true; bust(e) }
      caught += (target - caught) * Math.min(1, dt * 7)
      turn += dt * 0.22 * (1 - caught)
      g.rotation.set(Math.sin(t * 0.3) * 0.12, turn * (1 - caught) + Math.round(turn / 6.2832) * 6.2832 * caught, 0)
      P.forEach((p, i) => {
        const ring = i < RING
        const s = size[i] * (ring ? 1 + caught * 1.1 + caught * 0.18 * Math.sin(t * 7 - i) : 1 - caught * 0.45)
        nodes.set(i, v.copy(p).multiplyScalar(ring ? 1 + caught * 0.22 : 1 + caught * 0.3), ID, s)
        nodes.paint(i, ring ? 1 : caught > 0.5 ? 1.2 : (i % 3 ? 1 : 0.12), ring && caught > 0.3 ? 1 : 0)
      })
      E.forEach(([a, b, ring], i) => {
        const pa = v.copy(P[a]).multiplyScalar(a < RING ? 1 + caught * 0.22 : 1 + caught * 0.3), pb = v2.copy(P[b]).multiplyScalar(b < RING ? 1 + caught * 0.22 : 1 + caught * 0.3)
        const len = pa.distanceTo(pb), dir = pb.clone().sub(pa)
        q.setFromUnitVectors(UP, dir.clone().normalize())
        const w = ring ? 0.02 + caught * 0.05 : 0.013 * (1 - caught * 0.6)
        wires.set(i, pa.clone().addScaledVector(dir, 0.5), q, w, len, w)
        for (let j = 0; j < 2; j++) {
          const k = (t * (ring ? 0.55 + caught * 0.7 : 0.35) + i * 0.37 + j * 0.5) % 1
          const s = (ring ? 0.1 + caught * 0.08 : 0.055 * (1 - caught)) + 0.001
          coins.set(i * 2 + j, pa.clone().addScaledVector(dir, k), q2.setFromAxisAngle(UP, t * 3 + i), s)
          coins.paint(i * 2 + j, 1, ring || caught < 0.4 ? 1 : 0)
        }
      })
      nodes.flush(true); wires.flush(); coins.flush(true)
    },
  }
}

// ---- Below Four Bits: crush a robot, live ----------------------------------
export interface Bits extends World { onBits?: (b: number) => void; manual: boolean }
export function bits(): Bits {
  const g = new Group(), bot = robot()
  bot.scale.setScalar(1.9)
  const orbit = new Swarm(new BoxGeometry(1, 1, 1), 90), R = rng(5)
  const o = Array.from({ length: 90 }, () => ({ a: R() * 6.283, r: 3 + R() * 1.5, y: (R() - 0.5) * 5.4, s: 0.06 + R() * 0.17, w: 0.15 + R() * 0.4 }))
  g.add(bot, orbit.mesh)
  const demo = [16, 8, 6, 5, 4, 3, 2, 1]
  let age = 0
  const me: Bits = {
    group: g, spot: '#6f7bff', aside: true, cam: shot(0, 0.6, 12, 36), grid: 0.4, manual: false,
    enter() { age = 0; me.manual = false },
    leave(e) { e.bits = 16 },
    update(dt, t, e) {
      age += dt
      if (!me.manual) { // shows off on arrival: down to 2 bits and back
        const p = age - 1, i = p < 0 ? 0 : p < 2.1 ? Math.floor(p / 0.3) : p < 3.2 ? 6 : Math.max(0, 6 - Math.floor((p - 3.2) / 0.12))
        const b = demo[Math.min(i, 6)]
        if (b !== e.bits) { e.bits = b; snd.thunk(0.4 + b / 12); me.onBits?.(b) }
        if (p > 5) me.manual = true
      }
      const low = clamp((5 - e.bits) / 4)
      bot.position.y = Math.sin(t * 1.5) * 0.15 - 0.45
      bot.rotation.set(e.pointer.y * -0.25, e.pointer.x * 0.5 - 0.25 + Math.sin(t * 0.6) * 0.15, low * 0.3 * Math.sin(t * 2))
      const blink = t % 3.7 < 0.13 ? 0.1 : 1
      for (const eye of bot.userData.eyes) eye.scale.set(1, 1, e.bits <= 2 ? 0.18 : blink)
      o.forEach((p, i) => {
        p.a += dt * p.w
        orbit.set(i, v.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r), q.setFromAxisAngle(UP, t + i), p.s)
        orbit.paint(i, i % 3 ? 0.1 : 1, i % 3 ? 0 : 1)
      })
      orbit.flush(true)
    },
  }
  return me
}

// ---- GEOSTOCKS: something happens here, something moves there ---------------
export function globe(): World {
  const g = new Group(), n = land.length / 2, C = 44
  const spin = new Group()
  const ball = mesh(new SphereGeometry(2.3, 56, 40), 1.25)
  const pins = new Swarm(new CylinderGeometry(1, 1, 1, 6), n).plain()
  spin.add(ball, pins.mesh)
  const candles = new Swarm(new BoxGeometry(1, 1, 1), C), wicks = new Swarm(new BoxGeometry(1, 1, 1), C, 0.1)
  g.add(spin, candles.mesh, wicks.mesh)
  g.rotation.z = 0.28
  const pts = Array.from({ length: n }, (_, i) => {
    const la = (land[i * 2] * Math.PI) / 180, lo = (land[i * 2 + 1] * Math.PI) / 180
    const p = new Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo))
    return { p, q: new Quaternion().setFromUnitVectors(UP, p) }
  })
  const val = new Float32Array(C), vel = new Float32Array(C)
  const shocks: { p: Vector3; at: number }[] = []
  let next = 0.8, turn = -1.5
  const hit = (p: Vector3, t: number, e: Engine, big: boolean) => {
    shocks.push({ p, at: t })
    if (shocks.length > 4) shocks.shift()
    for (let i = 0; i < C; i++) vel[i] += (Math.random() - 0.5) * (big ? 15 : 7)
    if (big) { e.shake = 0.9; snd.boom(0.5) }
  }
  return {
    group: g, spot: '#ff8a00', aside: true, cam: shot(0, 1, 13, 36), sky: 1,
    enter: (e) => { next = e.t + 0.8; turn = -1.5; shocks.length = 0 },
    tap(ray, e) {
      const h = ray.intersectObject(ball)[0]
      if (!h) return false
      hit(spin.worldToLocal(h.point.clone()).normalize(), e.t, e, true)
      next = e.t + 4
      return true
    },
    update(dt, t, e) {
      turn += dt * 0.12; spin.rotation.y = turn
      if (t > next) { next = t + 2.4; hit(pts[Math.floor(Math.random() * n)].p, t, e, false) }
      pts.forEach((s, i) => {
        let h = 0
        for (const k of shocks) { const x = Math.acos(clamp(s.p.dot(k.p), -1, 1)) - (t - k.at) * 1.25; h += Math.exp(-x * x * 26) * Math.exp(-(t - k.at) * 0.7) }
        const H = 0.05 + h * 1.25
        pins.set(i, v.copy(s.p).multiplyScalar(2.3 + H / 2), s.q, 0.052, H, 0.052)
        pins.paint(i, h > 0.06 ? 1 : 0.1, h > 0.06 ? 1 : 0)
      })
      pins.flush(true)
      for (let i = 0; i < C; i++) {
        vel[i] += (-val[i] * 14 + Math.sin(t * 1.1 + i * 0.6) * 5) * dt
        vel[i] *= Math.exp(-dt * 2.2)
        val[i] += vel[i] * dt
        const a = (i / C) * Math.PI * 2 - t * 0.12, H = 0.1 + Math.abs(val[i]) * 0.95
        q.setFromAxisAngle(UP, -a)
        v.set(Math.cos(a) * 3.75, val[i] * 0.45, Math.sin(a) * 3.75)
        candles.set(i, v, q, 0.24, H, 0.24)
        candles.paint(i, val[i] > 0 ? 1 : 0.1, val[i] > 0 ? 1 : 0)
        wicks.set(i, v, q, 0.03, H + 0.35, 0.03)
      }
      candles.flush(true); wicks.flush()
    },
  }
}

// ---- Who: keep it up -------------------------------------------------------
export interface Kick extends World { onCount?: (n: number) => void }
export function kick(): Kick {
  const g = new Group(), ball = football(), FLOOR = -2.1
  const shadow = mesh(new CylinderGeometry(1, 1, 0.01, 40), 0.1)
  g.add(ball, put(shadow, 0, FLOOR - 1, 0))
  const p = new Vector3(0, 7, 0), vel = new Vector3(), spin = new Vector3(2, 1, 0)
  let smash = 0, count = 0, r = 1.15
  const me: Kick = {
    group: g, spot: '#ff5fa2', aside: true, grid: 0.6, cam: shot(0, 0.6, 11, 38),
    layout: (w) => { r = w.phone ? 0.9 : 1.15 },
    enter() { p.set(0, 6, 0); vel.set(0, 0, 0); count = 0; smash = 0 },
    tap(ray, e) {
      if (!ray.intersectObject(ball, true)[0]) return false
      count++
      me.onCount?.(count)
      if (count % 5 === 0) { smash = 0.001; snd.whoosh() } // straight at your face
      else { vel.set((Math.random() - 0.5) * 3.4, 8.6, 0); e.shake = 0.35 }
      spin.set(Math.random() * 14 - 7, Math.random() * 10 - 5, Math.random() * 14 - 7)
      snd.thunk(1.2 + Math.min(count, 12) * 0.06)
      return true
    },
    update(dt, _t, e) {
      if (smash > 0) {
        smash += dt * 2.6
        p.lerp(v.set(0, 0.6, 9.1), clamp(smash) ** 3)
        if (smash > 1) { smash = 0; e.impact(1.6); snd.boom(0.9); p.set(0, 0.4, 3); vel.set(0, 6, -5) }
      } else {
        vel.y -= 13 * dt
        vel.x -= p.x * 2.2 * dt
        vel.z -= p.z * 3 * dt
        vel.z *= Math.exp(-dt * 2)
        p.addScaledVector(vel, dt)
        if (p.y < FLOOR + r - 1 && vel.y < 0) {
          p.y = FLOOR + r - 1
          if (vel.y < -4 && count) { count = 0; me.onCount?.(0) }
          vel.y = Math.max(-vel.y * 0.7, 3.2)
        }
      }
      ball.position.copy(p)
      ball.scale.setScalar(r)
      ball.rotation.x += spin.x * dt; ball.rotation.y += spin.y * dt; ball.rotation.z += spin.z * dt
      spin.multiplyScalar(Math.exp(-dt * 0.5))
      shadow.position.set(p.x, FLOOR - 1.02, p.z)
      shadow.scale.setScalar(clamp(1.15 - (p.y - FLOOR) * 0.11, 0.25, 1.1) * r)
    },
  }
  return me
}
