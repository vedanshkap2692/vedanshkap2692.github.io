import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { CuboidCollider, CylinderCollider, Physics, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier'
import { Suspense, useMemo, useRef } from 'react'
import { BufferAttribute, IcosahedronGeometry, Vector3 } from 'three'
import type { Route } from '../route'
import { sfx } from '../sound'
import { getConstants, useConstants } from './constants'
import { C } from './look'
import { SET } from './shots'

// Real physics on the landing set: a football on the floor at the left of the
// desk and a few desk toys (dice, Newton's apple) that pop when clicked. The
// constants (gravity, time) come from the panel; on every other page the world
// stands still and nothing here takes a click, so the page objects keep theirs.

const DESK = { x: 0.15, z: 0.1, w: 1.9, d: 0.85, t: 0.03 }
const BALL_R = 0.06
const BALL_HOME: [number, number, number] = [0.08, 0.76 + BALL_R + 0.01, 0.43]

type Toy = { kind: 'die' | 'apple'; home: [number, number, number]; color: string; size: number }
// free spots on the desk top: front of the typewriter's right, and front left by the mug
const top = SET.deskTop
const TOYS: Toy[] = [
  { kind: 'die', home: [0.36, top + 0.03, 0.36], color: C.orange, size: 0.04 },
  { kind: 'die', home: [0.43, top + 0.03, 0.3], color: C.shell, size: 0.035 },
  { kind: 'die', home: [0.31, top + 0.08, 0.3], color: C.graphite, size: 0.03 },
  { kind: 'apple', home: [-0.42, top + 0.04, 0.33], color: '#b3302a', size: 0.035 },
  { kind: 'die', home: [-0.55, top + 0.03, 0.36], color: C.shellDark, size: 0.035 },
]

export function Playground({ route }: { route: Route }) {
  const { gravity } = useConstants()
  const active = route === 'landing'
  return (
    <Suspense fallback={null}>
      {/* paused: the world is stepped by hand below, so time can run slow */}
      <Physics gravity={[0, -gravity, 0]} paused timeStep={1 / 60}>
        <Stepper active={active} />
        <Bounds />
        <Football active={active} />
        {TOYS.map((t, i) => (
          <Thing key={i} toy={t} active={active} />
        ))}
      </Physics>
    </Suspense>
  )
}

function Stepper({ active }: { active: boolean }) {
  const { step } = useRapier()
  useFrame((_, dt) => {
    if (!active) return
    step(Math.min(dt, 1 / 20) * getConstants().timeScale)
  })
  return null
}

// invisible stand-ins for the floor, wall, desk top and the big objects on it
function Bounds() {
  const y = SET.deskTop
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[20, 0.5, 20]} position={[0, -0.5, 0]} restitution={0.6} friction={0.8} />
      <CuboidCollider args={[20, 10, 0.5]} position={[0, 10, SET.wallZ - 0.5]} restitution={0.5} />
      <CuboidCollider args={[DESK.w / 2, DESK.t / 2, DESK.d / 2]} position={[DESK.x, y - DESK.t / 2, DESK.z]} restitution={0.3} friction={0.7} />
      {/* the desk's pedestal at the left, so the ball bounces off it */}
      <CuboidCollider args={[0.22, (y - 0.03) / 2, 0.4]} position={[DESK.x - DESK.w / 2 + 0.24, (y - 0.03) / 2, DESK.z - 0.01]} />
      {/* rough boxes for the objects on the desk */}
      <CuboidCollider args={[0.16, 0.12, 0.16]} position={[SET.projector[0], y + 0.12, SET.projector[2]]} />
      <CuboidCollider args={[0.18, 0.08, 0.18]} position={[SET.typewriter[0], y + 0.08, SET.typewriter[2]]} />
      <CuboidCollider args={[0.15, 0.16, 0.05]} position={[SET.corkboard[0], y + 0.16, SET.corkboard[2]]} />
      <CuboidCollider args={[0.14, 0.01, 0.1]} position={[SET.notebook[0], y + 0.01, SET.notebook[2]]} />
      <CylinderCollider args={[0.05, 0.045]} position={[SET.mug[0], y + 0.05, SET.mug[2]]} />
      <CylinderCollider args={[0.15, 0.08]} position={[SET.plant[0], y + 0.15, SET.plant[2]]} />
      <CylinderCollider args={[0.15, 0.06]} position={[SET.deskLamp[0], y + 0.15, SET.deskLamp[2]]} />
    </RigidBody>
  )
}

// A subdivided icosahedron, flat-shaded, its faces painted black near the 12
// original vertices: twelve pentagons on white, the classic ball from afar.
function footballGeometry(r: number) {
  const g = new IcosahedronGeometry(r, 3)
  const ico = new IcosahedronGeometry(1, 0)
  const pos = ico.getAttribute('position')
  const corners: Vector3[] = []
  for (let i = 0; i < pos.count; i++) {
    const v = new Vector3().fromBufferAttribute(pos, i).normalize()
    if (!corners.some((c) => c.distanceTo(v) < 1e-3)) corners.push(v)
  }
  const p = g.getAttribute('position')
  const colors = new Float32Array(p.count * 3)
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i)
    b.fromBufferAttribute(p, i + 1)
    c.fromBufferAttribute(p, i + 2)
    const centre = a.add(b).add(c).normalize()
    const near = Math.max(...corners.map((k) => k.dot(centre)))
    const shade = near > 0.94 ? 0.06 : 0.95
    for (let j = 0; j < 3; j++) colors.set([shade, shade, shade * 0.98], (i + j) * 3)
  }
  g.setAttribute('color', new BufferAttribute(colors, 3))
  return g
}

function useEscapeGuard(body: React.RefObject<RapierRigidBody | null>, home: [number, number, number], active: boolean) {
  const chaosClock = useRef(0)
  useFrame((_, dt) => {
    const rb = body.current
    if (!rb || !active) return
    const t = rb.translation()
    if (t.y < -2 || Math.abs(t.x) > 8 || t.z > 8 || t.y > 12) {
      rb.setTranslation({ x: home[0], y: home[1] + 0.3, z: home[2] }, true)
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
      rb.setAngvel({ x: 0, y: 0, z: 0 }, true)
    }
    const { chaos, gravity } = getConstants()
    chaosClock.current += dt
    // with chaos on, or gravity nearly gone, things drift: a tiny nudge now and then
    if ((chaos || gravity < 0.3) && chaosClock.current > (chaos ? 0.6 : 1.8)) {
      chaosClock.current = 0
      const m = rb.mass()
      const k = chaos ? 0.25 : 0.04
      rb.applyImpulse({ x: (Math.random() - 0.5) * k * m, y: Math.random() * k * m, z: (Math.random() - 0.5) * k * m }, true)
      rb.applyTorqueImpulse({ x: (Math.random() - 0.5) * 0.001 * m, y: (Math.random() - 0.5) * 0.001 * m, z: 0 }, true)
    }
  })
}

function pointerHandlers(active: boolean, onHit: (e: ThreeEvent<MouseEvent>) => void) {
  if (!active) return {}
  return {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      onHit(e)
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      document.body.style.cursor = ''
    },
  }
}

function Football({ active }: { active: boolean }) {
  const body = useRef<RapierRigidBody>(null)
  const geometry = useMemo(() => footballGeometry(BALL_R), [])
  useEscapeGuard(body, BALL_HOME, active)
  const kick = (e: ThreeEvent<MouseEvent>) => {
    const rb = body.current
    if (!rb) return
    const dir = e.ray.direction.clone().setY(0).normalize()
    const m = rb.mass()
    const power = 3.2 + Math.random() * 1.6
    rb.applyImpulse({ x: dir.x * power * m, y: (1.6 + Math.random() * 1.4) * m, z: dir.z * power * m }, true)
    rb.applyTorqueImpulse({ x: (Math.random() - 0.5) * 0.02 * m, y: (Math.random() - 0.5) * 0.02 * m, z: (Math.random() - 0.5) * 0.02 * m }, true)
    sfx.key()
  }
  return (
    <RigidBody ref={body} position={BALL_HOME} colliders="ball" restitution={0.72} friction={0.6} linearDamping={0.15} angularDamping={0.4} mass={0.43} ccd>
      <mesh geometry={geometry} castShadow receiveShadow {...pointerHandlers(active, kick)}>
        <meshStandardMaterial vertexColors flatShading roughness={0.5} envMapIntensity={0.6} />
      </mesh>
    </RigidBody>
  )
}

function Thing({ toy, active }: { toy: Toy; active: boolean }) {
  const body = useRef<RapierRigidBody>(null)
  useEscapeGuard(body, toy.home, active)
  const pop = () => {
    const rb = body.current
    if (!rb) return
    const m = rb.mass()
    rb.applyImpulse({ x: (Math.random() - 0.5) * 0.8 * m, y: (1.4 + Math.random()) * m, z: (Math.random() - 0.5) * 0.8 * m }, true)
    rb.applyTorqueImpulse({ x: (Math.random() - 0.5) * 0.004 * m, y: (Math.random() - 0.5) * 0.004 * m, z: (Math.random() - 0.5) * 0.004 * m }, true)
    sfx.key()
  }
  const handlers = pointerHandlers(active, pop)
  const s = toy.size
  if (toy.kind === 'apple') {
    return (
      <RigidBody ref={body} position={toy.home} colliders="ball" restitution={0.35} friction={0.8} angularDamping={0.6} mass={0.15}>
        <group {...handlers}>
          <mesh castShadow scale={[1, 0.9, 1]}>
            <sphereGeometry args={[s, 24, 18]} />
            <meshStandardMaterial color={toy.color} roughness={0.35} />
          </mesh>
          <mesh position={[0, s * 0.95, 0]} rotation={[0, 0, 0.3]} castShadow>
            <cylinderGeometry args={[s * 0.06, s * 0.08, s * 0.5, 6]} />
            <meshStandardMaterial color="#4a3020" roughness={0.9} />
          </mesh>
          <mesh position={[s * 0.25, s * 1.05, 0]} rotation={[0, 0, -0.9]} scale={[1, 0.35, 0.6]}>
            <sphereGeometry args={[s * 0.3, 8, 6]} />
            <meshStandardMaterial color="#5f8a3a" roughness={0.7} />
          </mesh>
        </group>
      </RigidBody>
    )
  }
  return (
    <RigidBody ref={body} position={toy.home} rotation={[0.2, toy.home[0] * 3, 0.1]} colliders="cuboid" restitution={0.3} friction={0.7} mass={0.05}>
      <group {...handlers}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[s, s, s]} />
          <meshStandardMaterial color={toy.color} roughness={0.4} />
        </mesh>
        {/* pips on the top face, enough to read as a die */}
        {[[-1, -1], [1, 1], [0, 0]].map(([px, pz], i) => (
          <mesh key={i} position={[px * s * 0.25, s / 2 + 0.0005, pz * s * 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[s * 0.08, 12]} />
            <meshStandardMaterial color={toy.color === C.graphite ? C.paper : C.key} />
          </mesh>
        ))}
      </group>
    </RigidBody>
  )
}
