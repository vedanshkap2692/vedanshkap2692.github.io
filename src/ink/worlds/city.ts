import { BoxGeometry, Group, Quaternion, Vector3 } from 'three'
import type { World } from '../engine'
import { clamp, robot, smooth, Swarm } from '../kit'
import { dayOf, year, type Year } from '../github'
import * as snd from '../sound'

// The GitHub calendar. It arrives as the flat grid everyone knows, then stands
// up into a city: one tower a day. A robot hops through the year, and every
// landing plays that week as a note.

export interface City extends World {
  onDay?: (i: number | null, x: number, y: number) => void
  onMonths?: (l: { name: string; x: number; y: number }[]) => void
  play(): void
  setYear(y: Year): void
}

const v = new Vector3(), ID = new Quaternion(), MAX = 378, PENTA = [0, 2, 4, 7, 9]

export function makeCity(): City {
  const g = new Group(), towers = new Swarm(new BoxGeometry(1, 1, 1), MAX), bot = robot()
  g.add(towers.mesh, bot)
  let data = year, skew = 0, weeks = 53, phone = false, cell = 0.3
  let age = 0, run = -1, landed = -1, hot: number | null = null, px = 9, py = 9, tick = 0
  let tops: { row: number; n: number; sum: number }[] = []
  const hop = new Float32Array(60)
  const shocks: { x: number; z: number; at: number }[] = []
  const flat = { pos: new Vector3(0, 17, 0.6), look: new Vector3() }, stand = { pos: new Vector3(), look: new Vector3() }

  const spotOf = (col: number, row: number, out: Vector3) =>
    phone ? out.set((row - 3) * cell, 0, (col - weeks / 2) * cell - 3.8) : out.set((col - (weeks - 1) / 2) * cell, 0, (row - 3) * cell * 1.12)
  const tall = (n: number) => (n ? 0.16 + Math.pow(n, 0.78) * 0.33 : 0.05)

  function setYear(y: Year) {
    data = y
    skew = dayOf(y, 0).getUTCDay()
    weeks = Math.ceil((y.counts.length + skew) / 7)
    tops = Array.from({ length: weeks }, () => ({ row: 3, n: 0, sum: 0 }))
    y.counts.forEach((n, i) => {
      const w = tops[Math.floor((i + skew) / 7)]
      w.sum += n
      if (n > w.n) { w.n = n; w.row = (i + skew) % 7 }
    })
  }
  setYear(year)

  const me: City = {
    group: g, spot: '#2fdc5a', grid: 0.35, sky: 0, cam: { pos: new Vector3(0, 17, 0.6), look: new Vector3(), fov: 36 },
    setYear,
    play() { run = 0; landed = -1; if (age > 2) age = 2 },
    layout(w) {
      phone = w.phone
      me.aside = phone
      cell = phone ? 0.36 : Math.min(0.42, (9.3 * w.aspect * 0.93) / 53)
      if (phone) { stand.pos.set(0, 8.4, 11.5); stand.look.set(0, 0, -2.5) }
      else { stand.pos.set(0, 6.6, 13); stand.look.set(0, 2.25, 0) }
    },
    enter() { age = 0; run = -1; landed = -1; hot = null; px = py = 9; shocks.length = 0; hop.fill(0) },
    leave() { me.onDay?.(null, 0, 0) },
    tap(ray, e) {
      towers.mesh.boundingSphere = null
      const h = ray.intersectObject(towers.mesh)[0]
      if (!h) return false
      shocks.push({ x: h.point.x, z: h.point.z, at: e.t })
      if (shocks.length > 4) shocks.shift()
      e.shake = 0.6
      snd.boom(0.5)
      return true
    },
    update(dt, t, e) {
      age += dt
      const k = smooth((age - 0.75) / 1.2)
      me.cam.pos.lerpVectors(flat.pos, stand.pos, k)
      me.cam.look.lerpVectors(flat.look, stand.look, k)
      if (run < 0 && landed < 0 && age > 2.1) run = 0
      if (run >= 0) {
        run += dt * 6.4
        const w = Math.min(weeks - 1, Math.floor(run))
        if (w !== landed) {
          landed = w
          hop[w] = 1
          const n = Math.round(Math.min(1, tops[w].sum / 40) * 14)
          snd.note(196 * Math.pow(2, (12 * Math.floor(n / 5) + PENTA[n % 5]) / 12), tops[w].sum ? 0.28 : 0.07)
        }
        if (run >= weeks - 1) run = -1
      }
      const height = (i: number) => {
        const col = Math.floor((i + skew) / 7), row = (i + skew) % 7, up = clamp((age - 0.95 - col * 0.014) / 0.55)
        spotOf(col, row, v)
        let h = 0.04 + tall(data.counts[i]) * (up >= 1 ? 1 : up * up * (3 - 2 * up) * (1 + 0.9 * Math.sin(up * Math.PI)))
        h *= 1 + hop[col] * 0.45
        for (const s of shocks) { const a = t - s.at, x = Math.hypot(v.x - s.x, v.z - s.z) - a * 7; h += 1.5 * Math.exp(-x * x * 2.2) * Math.exp(-a * 1.3) }
        return h
      }
      for (let w = 0; w < weeks; w++) hop[w] *= Math.exp(-dt * 5)
      for (let i = 0; i < MAX; i++) {
        if (i >= data.counts.length) { towers.set(i, v.set(0, -50, 0), ID, 0.001); continue }
        const h = height(i), n = data.counts[i]
        towers.set(i, v.setY(h / 2), ID, cell * 0.8, h, cell * 0.8)
        towers.paint(i, i === hot ? 0.1 : n === 0 ? 1.2 : n < 3 ? 1.3 : n < 6 ? 1.05 : n < 10 ? 0.85 : 0.68, n && i !== hot ? 1 : 0)
      }
      towers.flush(true)

      // the robot: idles on this week, or hops through all of them
      const at = run >= 0 ? run : weeks - 1, a = Math.floor(at), f = at - a, b = Math.min(weeks - 1, a + 1)
      const roof = (w: number, out: Vector3) => {
        spotOf(w, tops[w].row, out)
        const i = w * 7 + tops[w].row - skew
        const x = out.x, z = out.z, h = i >= 0 && i < data.counts.length ? height(i) : 0
        return out.set(x, h, z)
      }
      const p = roof(a, new Vector3()).lerp(roof(b, new Vector3()), f), s = phone ? 0.34 : 0.4
      bot.position.set(p.x, p.y + s * 0.8 + (run >= 0 ? Math.sin(f * Math.PI) * 0.75 : Math.abs(Math.sin(t * 2.4)) * 0.12), p.z)
      bot.rotation.set(0, run >= 0 && !phone ? 0.75 : Math.sin(t * 0.8) * 0.4, run >= 0 ? -0.12 : 0)
      bot.scale.setScalar(s * smooth((age - 1.7) / 0.35) + 0.0001)
      for (const eye of bot.userData.eyes) eye.scale.set(1, 1, t % 3.1 < 0.12 ? 0.1 : 1)

      if (age > 2.1 && ++tick % 3 === 0 && (px !== e.pointer.x || py !== e.pointer.y)) {
        const first = px === 9
        px = e.pointer.x; py = e.pointer.y
        if (!first) {
          towers.mesh.boundingSphere = null
          const hit = e.cast().intersectObject(towers.mesh)[0]
          hot = hit?.instanceId ?? null
          if (hot === null) me.onDay?.(null, 0, 0)
          else { const h = height(hot), u = e.toUv(v.setY(h)); me.onDay?.(hot, u.x, 1 - u.y) }
        }
      }
      if (me.onMonths) {
        const out: { name: string; x: number; y: number }[] = []
        let last = dayOf(data, 0).getUTCMonth(), lastCol = -9
        for (let c = 0; c < weeks; c++) {
          const d = dayOf(data, Math.max(0, c * 7 - skew)), m = d.getUTCMonth()
          if (m === last) continue
          last = m
          if (c - lastCol < 3) continue
          lastCol = c
          spotOf(c, phone ? -0.6 : 7.1, v)
          const u = e.toUv(v)
          out.push({ name: d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }), x: u.x, y: 1 - u.y })
        }
        me.onMonths(out)
      }
    },
  }
  return me
}
