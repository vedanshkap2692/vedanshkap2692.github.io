import {
  Color, DepthTexture, GLSL3, Group, Matrix4, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Raycaster, Scene,
  ShaderMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { clamp, shared, smooth } from './kit'
import { printFrag, printVert } from './shaders'
import * as snd from './sound'

export interface View { w: number; h: number; aspect: number; phone: boolean }
export interface World {
  group: Group
  spot: string
  grid?: number
  sky?: number
  /** how much the hole bends the things behind it, 0..1 */
  lens?: number
  /** the world shares the screen with a text column, so its centre moves over */
  aside?: boolean
  cam: { pos: Vector3; look: Vector3; fov: number }
  layout?(v: View): void
  enter?(e: Engine): void
  leave?(e: Engine): void
  update(dt: number, t: number, e: Engine): void
  /** a click on the scene; return true if something was hit */
  tap?(ray: Raycaster, e: Engine): boolean
}

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches

export class Engine {
  gl: WebGLRenderer
  cam = new PerspectiveCamera(36, 1, 0.1, 90)
  scene = new Scene()
  t = 0
  view: View = { w: 1, h: 1, aspect: 1, phone: false }
  /** the black hole: centre, Schwarzschild radius, disk size 0..1 */
  hole = { pos: shared.uHole.value, rs: 0, disk: 1 }
  world!: World
  pointer = new Vector2(0, 0)
  held = false
  speed = 0
  shake = 0
  bits = 16
  onHover?: (hit: boolean) => void

  private rt!: WebGLRenderTarget
  private post: ShaderMaterial
  private quad = new Scene()
  private flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private scale = Math.min(devicePixelRatio, 1.75)
  private raf = 0
  private last = 0
  private slow = 0
  private frames = 0
  private flash = 0
  private trip: { to: World; at: number; swapped: boolean; onSwap: () => void } | null = null
  private ray = new Raycaster()
  private look = new Vector2()
  private spotNow = new Color('#ffe100')
  private spotTo = new Color('#ffe100')

  constructor(public canvas: HTMLCanvasElement) {
    this.gl = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
    this.gl.setClearColor(0, 0)
    this.post = new ShaderMaterial({
      glslVersion: GLSL3, vertexShader: printVert, fragmentShader: printFrag, depthTest: false,
      uniforms: Object.fromEntries(
        Object.entries({
          tInk: null, tNormal: null, tDepth: null, uRes: new Vector2(), uDpr: 1, uTime: 0, uNear: 0.1, uFar: 90, uInvProj: new Matrix4(), uCamWorld: new Matrix4(),
          uViewProj: new Matrix4(), uCam: new Vector3(), uHole: this.hole.pos, uRs: 0, uDiskN: new Vector3(0.22, 1, 0.3).normalize(), uDisk: 1, uSpotCol: this.spotNow,
          uInvert: 0, uSpeed: 0, uEat: 0, uIris: 9, uPix: 1, uLevels: 0, uGrid: 0, uSky: 0, uFocus: new Vector2(0.5, 0.5), uLens: 1,
        }).map(([k, value]) => [k, { value }]),
      ),
    })
    const q = new Mesh(new PlaneGeometry(2, 2), this.post)
    q.frustumCulled = false
    this.quad.add(q)
    this.resize()
    addEventListener('resize', this.resize)
  }

  set spot(c: string) { this.spotTo.setStyle(c, '') }
  get u() { return this.post.uniforms }
  get diskN() { return this.u.uDiskN.value as Vector3 }

  resize = () => {
    const w = innerWidth, h = innerHeight
    this.view = { w, h, aspect: w / h, phone: w < 760 }
    this.gl.setPixelRatio(this.scale)
    this.gl.setSize(w, h, false)
    const W = this.canvas.width, H = this.canvas.height
    this.rt?.dispose()
    this.rt = new WebGLRenderTarget(W, H, { count: 2, minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(W, H) })
    this.u.tInk.value = this.rt.textures[0]
    this.u.tNormal.value = this.rt.textures[1]
    this.u.tDepth.value = this.rt.depthTexture
    this.u.uRes.value.set(W, H)
    this.u.uDpr.value = this.scale
    this.world?.layout?.(this.view)
    this.frame()
  }

  private frame() {
    const { w, h, phone, aspect } = this.view
    this.cam.aspect = aspect
    if (this.world?.aside) phone ? this.cam.setViewOffset(w, h, 0, h * 0.24, w, h) : this.cam.setViewOffset(w, h, -w * 0.19, 0, w, h)
    else this.cam.clearViewOffset()
    this.cam.updateProjectionMatrix()
  }

  private mount(w: World) {
    if (this.world) {
      this.world.leave?.(this)
      this.scene.remove(this.world.group)
    }
    this.world = w
    this.hole.rs = 0
    this.bits = 16
    this.spot = w.spot
    this.spotNow.copy(this.spotTo)
    this.scene.add(w.group)
    w.layout?.(this.view)
    this.frame()
    w.enter?.(this)
  }

  /** swallow this world, print the next */
  go(to: World, onSwap: () => void = () => {}, instant = still) {
    if (instant || !this.world) {
      this.mount(to)
      onSwap()
      return
    }
    if (this.trip) {
      if (!this.trip.swapped) Object.assign(this.trip, { to, onSwap })
      else this.trip = { to, at: 0, swapped: false, onSwap }
      return
    }
    const f = this.hole.rs > 0.01 ? this.toUv(this.hole.pos) : new Vector2(0.5, 0.5)
    this.u.uFocus.value.copy(f)
    this.trip = { to, at: 0, swapped: false, onSwap }
    snd.whoosh()
  }

  toUv(p: Vector3) {
    const v = p.clone().project(this.cam)
    return new Vector2(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5)
  }

  /** one inverted frame-pair, the way manga prints a hit */
  impact(power = 1) {
    this.shake = Math.max(this.shake, power)
    this.speed = Math.max(this.speed, power)
    if (!still) this.flash = 0.1
  }

  aim(x: number, y: number) {
    this.pointer.set((x / this.view.w) * 2 - 1, 1 - (y / this.view.h) * 2)
  }
  cast() {
    this.ray.setFromCamera(this.pointer, this.cam)
    return this.ray
  }

  start() {
    this.last = performance.now()
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop)
      const ms = now - this.last
      this.last = now
      this.step(Math.min(ms, 50) / 1000)
      // keep it smooth: drop print resolution on slow GPUs
      if (ms < 180 && ++this.frames > 30) {
        this.slow += ms
        if (this.frames === 75) {
          if (this.slow / 45 > 23 && this.scale > 0.7) {
            this.scale = Math.max(0.7, this.scale * 0.78)
            this.resize()
          }
          this.frames = 0
          this.slow = 0
        }
      }
    }
    this.raf = requestAnimationFrame(loop)
  }

  step(dt: number) {
    if (!this.world) return
    this.t += dt
    const u = this.u
    this.speed = Math.max(0, this.speed - dt * 1.5)
    this.shake *= Math.exp(-dt * 6)
    this.flash = Math.max(0, this.flash - dt)

    let eat = 0, iris = 9, push = 0, rush = 0
    if (this.trip) {
      const T = this.trip
      T.at += dt
      if (!T.swapped) {
        const k = clamp(T.at / 0.55)
        eat = k * k * k * 2.6
        rush = k
        push = k * k
        if (k >= 1) {
          this.mount(T.to)
          T.onSwap()
          T.swapped = true
          T.at = 0
          u.uFocus.value.set(this.world.aside && !this.view.phone ? 0.69 : 0.5, this.world.aside && this.view.phone ? 0.74 : 0.5)
          this.impact(1)
          snd.boom(0.7)
          iris = 0.02
          eat = 0
        }
      } else {
        const k = clamp(T.at / 0.5)
        iris = 0.05 + k * k * 2.6
        push = -(1 - smooth(k)) * 0.5
        if (k >= 1) this.trip = null
      }
    } else if (this.hole.rs > 0.01) u.uFocus.value.copy(this.toUv(this.hole.pos))

    this.world.update(dt, this.t, this)

    // camera: the shot, a little parallax, a little shake
    const c = this.world.cam
    this.look.lerp(this.pointer, 1 - Math.exp(-dt * 4))
    const s = still ? 0 : this.shake * 0.16
    this.cam.position.set(c.pos.x + this.look.x * 0.55 + (Math.random() - 0.5) * s, c.pos.y + this.look.y * 0.35 + (Math.random() - 0.5) * s, c.pos.z).multiplyScalar(this.world.aside && this.view.phone ? 1.42 : 1)
    this.cam.lookAt(c.look)
    const fov = c.fov * (1 - push * 0.45)
    if (this.cam.fov !== fov) {
      this.cam.fov = fov
      this.cam.updateProjectionMatrix()
    }
    this.cam.updateMatrixWorld()

    // the bit-crusher works on the geometry and on the print
    const b = this.bits
    shared.uSnap.value = b >= 16 ? 0 : 1.15 / Math.pow(2, b - 1) * (b < 8 ? 1 : 0.6)
    u.uPix.value = b >= 8 ? 1 : (8 - b) * 3.6 * this.scale
    u.uLevels.value = b >= 8 ? 0 : b >= 4 ? b : b
    shared.uRs.value = u.uRs.value = this.hole.rs

    this.spotNow.lerp(this.spotTo, 1 - Math.exp(-dt * 8))
    u.uDisk.value = this.hole.disk
    u.uTime.value = this.t
    u.uInvert.value = this.flash > 0 ? 1 : 0
    u.uSpeed.value = still ? 0 : Math.max(this.speed, rush)
    u.uEat.value = eat
    u.uIris.value = iris
    u.uGrid.value = this.world.grid ?? 0
    u.uLens.value = this.world.lens ?? 1
    u.uSky.value = this.world.sky ?? 0
    u.uInvProj.value.copy(this.cam.projectionMatrixInverse)
    u.uCamWorld.value.copy(this.cam.matrixWorld)
    u.uViewProj.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse)
    u.uCam.value.copy(this.cam.position)
    this.gl.setRenderTarget(this.rt)
    this.gl.clear()
    this.gl.render(this.scene, this.cam)
    this.gl.setRenderTarget(null)
    this.gl.render(this.quad, this.flat)
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    removeEventListener('resize', this.resize)
    this.rt.dispose()
    this.gl.dispose()
  }
}
