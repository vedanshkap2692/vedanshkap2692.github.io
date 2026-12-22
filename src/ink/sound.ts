// Synthesised effects, plus the real call routed through an analyser.
// Nothing makes a sound before the visitor's first press.

let ctx: AudioContext | null = null
let master: GainNode
let muted = false
const subs = new Set<() => void>()

export const isMuted = () => muted
export const onSound = (f: () => void) => (subs.add(f), () => void subs.delete(f))
export function toggleMute() {
  muted = !muted
  if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.03)
  subs.forEach((f) => f())
}

export function wake() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 0.8
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(c: AudioContext, secs: number) {
  const b = c.createBuffer(1, c.sampleRate * secs, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = c.createBufferSource()
  s.buffer = b
  return s
}

function env(c: AudioContext, peak: number, attack: number, decay: number) {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, c.currentTime)
  g.gain.exponentialRampToValueAtTime(peak, c.currentTime + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + attack + decay)
  g.connect(master)
  return g
}

let hum: { stop: () => void; set: (v: number) => void } | null = null
export function charge(v: number) {
  if (!ctx) return
  if (v <= 0) {
    hum?.stop()
    hum = null
    return
  }
  if (!hum) {
    const c = ctx
    const g = c.createGain()
    g.gain.value = 0.0001
    g.connect(master)
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.connect(g)
    const a = c.createOscillator()
    const b = c.createOscillator()
    a.type = b.type = 'sawtooth'
    a.connect(f)
    b.connect(f)
    a.start()
    b.start()
    hum = {
      set(x) {
        a.frequency.setTargetAtTime(36 + x * 60, c.currentTime, 0.05)
        b.frequency.setTargetAtTime(36.7 + x * 63, c.currentTime, 0.05)
        f.frequency.setTargetAtTime(90 + x * x * 1500, c.currentTime, 0.05)
        g.gain.setTargetAtTime(0.05 + x * 0.22, c.currentTime, 0.05)
      },
      stop() {
        g.gain.setTargetAtTime(0.0001, c.currentTime, 0.05)
        a.stop(c.currentTime + 0.4)
        b.stop(c.currentTime + 0.4)
      },
    }
  }
  hum.set(v)
}

export function boom(size = 1) {
  if (!ctx) return
  const c = ctx
  const o = c.createOscillator()
  o.frequency.setValueAtTime(150, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(26, c.currentTime + 0.7)
  o.connect(env(c, 0.8 * size, 0.005, 1.1))
  o.start()
  o.stop(c.currentTime + 1.3)
  const n = noise(c, 1.2)
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(5000, c.currentTime)
  f.frequency.exponentialRampToValueAtTime(120, c.currentTime + 1)
  n.connect(f).connect(env(c, 0.4 * size, 0.004, 1))
  n.start()
}

export function thunk(pitch = 1) {
  if (!ctx) return
  const c = ctx
  const o = c.createOscillator()
  o.type = 'triangle'
  o.frequency.setValueAtTime(300 * pitch, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(70 * pitch, c.currentTime + 0.12)
  o.connect(env(c, 0.35, 0.003, 0.16))
  o.start()
  o.stop(c.currentTime + 0.25)
}

export function whoosh() {
  if (!ctx) return
  const c = ctx
  const n = noise(c, 0.7)
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.4
  f.frequency.setValueAtTime(200, c.currentTime)
  f.frequency.exponentialRampToValueAtTime(3800, c.currentTime + 0.5)
  n.connect(f).connect(env(c, 0.3, 0.35, 0.2))
  n.start()
}

// ---- the call -------------------------------------------------------------
let el: HTMLAudioElement | null = null
let an: AnalyserNode | null = null
const bins = new Uint8Array(256)
export const callPlaying = () => !!el && !el.paused
export const callTime = () => (el ? [el.currentTime, el.duration || 0] : [0, 0])
export function toggleCall(url: string) {
  const c = wake()
  if (!el) {
    el = new Audio()
    el.crossOrigin = 'anonymous'
    el.src = url
    an = c.createAnalyser()
    an.fftSize = 512
    an.smoothingTimeConstant = 0.55
    c.createMediaElementSource(el).connect(an)
    an.connect(master)
    for (const e of ['play', 'pause', 'ended']) el.addEventListener(e, () => subs.forEach((f) => f()))
  }
  if (el.paused) void el.play().catch(() => subs.forEach((f) => f()))
  else el.pause()
}
export const stopCall = () => el?.pause()
/** loudness and 32 speech bands, 0..1 */
export function callLevels(out: Float32Array) {
  if (!an || !callPlaying()) return -1
  an.getByteFrequencyData(bins)
  let sum = 0
  for (let i = 0; i < 32; i++) {
    out[i] = bins[2 + Math.floor(i * 1.6)] / 255
    sum += out[i]
  }
  return sum / 32
}

/** a plucked note, for the year in music */
export function note(f: number, gain = 0.25) {
  if (!ctx) return
  const c = ctx
  for (const [m, g] of [[1, 1], [2.01, 0.35]]) {
    const o = c.createOscillator()
    o.type = 'triangle'
    o.frequency.value = f * m
    o.connect(env(c, gain * g, 0.004, 0.55 / m))
    o.start()
    o.stop(c.currentTime + 0.7)
  }
}
