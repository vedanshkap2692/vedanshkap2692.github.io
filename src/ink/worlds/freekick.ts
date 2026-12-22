import { BoxGeometry, CylinderGeometry, Group, Quaternion, SphereGeometry, Vector3 } from 'three'
import type { Engine, World } from '../engine'
import { clamp, football, link, mesh, put, robot, shared, smooth, Swarm } from '../kit'
import * as snd from '../sound'

// A free kick with a black hole where the wall should be. The dotted line is
// the real path: same integrator, same pull, so what you see is what flies.

export type Outcome = 'goal' | 'saved' | 'eaten' | 'wide' | 'orbit'
export interface FreeKick extends World { onEnd?: (o: Outcome, goals: number) => void; onAim?: () => void; shoot(): void }

const FLOOR = -3.4, R = 0.5, GOAL = { z: -9, w: 4, h: 3.1 }, INKS = ['#ff3b30', '#ffe100', '#00d4ff', '#ff5fa2', '#9dff00']
const v = new Vector3(), d = new Vector3(), ID = new Quaternion(), TEE = new Vector3(0, FLOOR + R, 5.4)

export function freekick(): FreeKick {
  const g = new Group(), ball = football(), keeper = robot(), hole = new Vector3(0, -1.5, -2), DOTS = 34, TRAIL = 40
  const path = new Swarm(new SphereGeometry(1, 8, 6), DOTS, 0.1), trail = new Swarm(new SphereGeometry(1, 12, 9), TRAIL, 1, 1)
  const shadow = mesh(new CylinderGeometry(1, 1, 0.01, 30), 0.1)
  const post = (x0: number, y0: number, x1: number, y1: number) => link(new Vector3(x0, y0, GOAL.z), new Vector3(x1, y1, GOAL.z), 0.11)
  const top = FLOOR + GOAL.h, net = new Swarm(new BoxGeometry(1, 1, 1), 28, 0.1).plain()
  g.add(ball, keeper, path.mesh, trail.mesh, shadow, net.mesh, post(-GOAL.w, FLOOR, -GOAL.w, top), post(GOAL.w, FLOOR, GOAL.w, top), post(-GOAL.w, top, GOAL.w, top))
  put(keeper, 0, FLOOR + 0.9, GOAL.z + 0.5)
  const pos = new Vector3(), vel = new Vector3(), was: Vector3[] = []
  let state: 'aim' | 'fly' | 'done' = 'aim', result: Outcome = 'wide', wind = false, age = 0, fly = 0, rest = 0, goals = 0, bulge = 0, dive = 0, auto = true, lens = 0

  const launch = (e: Engine | null, out: Vector3) => {
    const x = auto || !e ? Math.sin(age * 0.9) * 0.5 : e.pointer.x, y = auto || !e ? 0.05 : e.pointer.y
    const yaw = x * (e && e.view.phone ? 0.5 : 0.72), pitch = 0.1 + clamp((y + 0.7) / 1.6) * 0.5
    return out.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(13)
  }
  const pull = (p: Vector3, w: Vector3, dt: number) => {
    d.copy(hole).sub(p)
    const r = d.length()
    w.addScaledVector(d, (Math.min(46 / Math.pow(Math.max(r - 0.5, 0.3), 2), 160) / r) * dt)
    w.y -= 4.2 * dt
    p.addScaledVector(w, dt)
    if (p.y < FLOOR + R && w.y < 0) { p.y = FLOOR + R; w.y *= -0.55 }
    return r
  }
  let eng: Engine | null = null
  const fire = () => {
    if (state !== 'aim') return
    launch(eng, vel)
    pos.copy(TEE)
    was.length = 0
    state = 'fly'
    fly = 0
    snd.thunk(1.5)
    snd.whoosh()
    if (eng) eng.shake = 0.5
  }
  const end = (o: Outcome) => {
    state = 'done'
    result = o
    rest = 0
    if (o === 'goal') {
      goals++
      bulge = 1
      if (eng) { eng.impact(1.5); eng.spot = INKS[goals % INKS.length] }
      snd.boom(1)
    } else if (o === 'saved') { vel.set(vel.x * -0.4, 3.5, 7); snd.thunk(0.7); if (eng) eng.shake = 0.6 }
    else if (o === 'eaten') { snd.boom(0.6); if (eng) eng.shake = 0.8 }
    me.onEnd?.(o, goals)
  }

  const me: FreeKick = {
    group: g, spot: INKS[0], grid: 0.6, sky: 0.7, lens: 0, cam: { pos: new Vector3(0, 0.2, 15), look: new Vector3(0, -1.15, 0), fov: 38 },
    enter(e) { eng = e; state = 'aim'; age = 0; auto = true; wind = false; was.length = 0; e.hole.disk = 0.1; e.spot = INKS[goals % INKS.length] },
    leave(e) { shared.uTide.value = 0; e.held = false },
    tap() { auto = false; if (state === 'aim') wind = true; return false },
    shoot() { fire() },
    update(dt, t, e) {
      age += dt
      if (auto && (Math.abs(e.pointer.x) > 0.02 || Math.abs(e.pointer.y) > 0.02) && age > 1) auto = false
      const eaten = state === 'done' && result === 'eaten'
      lens += ((eaten ? 0.5 : 0.36) - lens) * Math.min(1, dt * 6)
      e.hole.pos.copy(hole)
      e.hole.rs = lens * smooth(age / 0.7) + 0.0001
      shared.uTide.value = 0.35

      if (state === 'aim') {
        pos.copy(TEE)
        if (wind && !e.held) { wind = false; fire() }
        ball.rotation.y += dt
      } else if (state === 'fly') {
        fly += dt
        for (let i = 0; i < 4 && state === 'fly'; i++) {
          const z = pos.z, r = pull(pos, vel, dt / 4)
          if (r < 0.62) end('eaten')
          else if (z > keeper.position.z && pos.z <= keeper.position.z && Math.abs(pos.x - keeper.position.x) < 1.25 && pos.y < FLOOR + 2.5) end('saved')
          else if (z > GOAL.z && pos.z <= GOAL.z && Math.abs(pos.x) < GOAL.w && pos.y < top) end('goal')
          else if (pos.z < GOAL.z - 6 || Math.abs(pos.x) > 13 || pos.z > 13) end('wide')
          else if (fly > 4.5) end('orbit')
        }
        was.unshift(pos.clone())
        if (was.length > TRAIL) was.pop()
        ball.rotation.x -= dt * 16
        ball.rotation.y += dt * 9
      } else {
        rest += dt
        if (result === 'goal') { pos.z = Math.max(pos.z - dt * 5, GOAL.z - 1.3); pos.y = Math.max(FLOOR + R, pos.y - dt * 4) }
        else if (result === 'saved') pull(pos, vel, dt)
        if (rest > 1.7) { state = 'aim'; was.length = 0; me.onAim?.() }
      }
      const size = eaten ? R * (1 - rest * 5) : state === 'aim' ? R * smooth(age / 0.5) : R
      ball.position.copy(pos)
      ball.scale.setScalar(Math.max(size, 0.001))
      shadow.position.set(pos.x, FLOOR + 0.01, pos.z)
      shadow.scale.setScalar(eaten ? 0.001 : clamp(R * (1.15 - (pos.y - FLOOR) * 0.15), 0.08, R))

      // the promise: where this shot is going to go
      const p = TEE.clone(), w = launch(e, new Vector3())
      let dead = state !== 'aim'
      for (let i = 0; i < DOTS; i++) {
        for (let j = 0; j < 3 && !dead; j++) dead = pull(p, w, 0.0145) < 0.62 || p.z < GOAL.z
        path.set(i, p, ID, dead ? 0.0001 : 0.085 + 0.04 * Math.max(0, Math.sin(t * 9 - i * 0.55)))
      }
      path.flush()
      for (let i = 0; i < TRAIL; i++) {
        const s = was[i]
        trail.set(i, s ?? v.set(0, -60, 0), ID, s ? 0.3 * (1 - i / TRAIL) : 0.0001)
      }
      trail.flush()

      // the keeper reads the shot, badly
      const before = dive
      dive += ((state === 'fly' && fly > 0.45 ? clamp(pos.x * 0.55, -2.6, 2.6) : Math.sin(t * 1.25) * 2.5) - dive) * Math.min(1, dt * 3.2)
      keeper.position.set(dive, FLOOR + 0.9 + Math.abs(Math.sin(t * 5)) * 0.14, GOAL.z + 0.5)
      keeper.rotation.z = clamp((before - dive) * 6, -0.5, 0.5)

      bulge = Math.max(0, bulge - dt * 0.7)
      for (let i = 0; i < 28; i++) {
        const up = i < 17, n = up ? (i / 16 - 0.5) * 2 : (i - 17) / 10
        const back = -0.9 - bulge * Math.abs(Math.sin(rest * 18 + i)) * 0.5
        if (up) net.set(i, v.set(n * GOAL.w, FLOOR + GOAL.h / 2, GOAL.z + back), ID, 0.03, GOAL.h, 0.03)
        else net.set(i, v.set(0, FLOOR + n * GOAL.h, GOAL.z + back), ID, GOAL.w * 2, 0.03, 0.03)
      }
      net.flush()
    },
  }
  return me
}
