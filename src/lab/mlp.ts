// A tiny 2-16-16-2 tanh MLP with Adam, trained in the browser. Weights can be
// fake-quantized per layer (uniform, symmetric) for the forward pass while
// gradients update the float master copy (straight-through estimator).

export type Point = { x: number; y: number; c: 0 | 1 }

export function spiral(n = 240, seed = 7): Point[] {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const pts: Point[] = []
  for (let i = 0; i < n; i++) {
    const c = (i % 2) as 0 | 1
    const t = (i / n) * 1.0 + 0.08
    const a = t * Math.PI * 2.6 + c * Math.PI
    const r = t * 0.9
    pts.push({ x: r * Math.cos(a) + (rnd() - 0.5) * 0.08, y: r * Math.sin(a) + (rnd() - 0.5) * 0.08, c })
  }
  return pts
}

const SIZES = [2, 16, 16, 2]

type Layer = { W: Float64Array; b: Float64Array; nin: number; nout: number }

export class MLP {
  layers: Layer[] = []
  m: Float64Array[] = []
  v: Float64Array[] = []
  t = 0
  bits = 16
  constructor(seed = 3) {
    let s = seed
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let l = 0; l < SIZES.length - 1; l++) {
      const nin = SIZES[l]
      const nout = SIZES[l + 1]
      const W = new Float64Array(nin * nout).map(() => (rnd() * 2 - 1) * Math.sqrt(3 / nin))
      this.layers.push({ W, b: new Float64Array(nout), nin, nout })
    }
    for (const L of this.layers) {
      this.m.push(new Float64Array(L.W.length), new Float64Array(L.b.length))
      this.v.push(new Float64Array(L.W.length), new Float64Array(L.b.length))
    }
  }

  // the weights the forward pass sees at the current bit-width
  quantized(): Float64Array[] {
    return this.layers.map((L) => quantize(L.W, this.bits))
  }

  forward(x: number, y: number, Ws = this.quantized()) {
    let a: number[] = [x, y]
    const acts: number[][] = [a]
    this.layers.forEach((L, l) => {
      const W = Ws[l]
      const out: number[] = new Array(L.nout)
      for (let o = 0; o < L.nout; o++) {
        let z = L.b[o]
        for (let i = 0; i < L.nin; i++) z += W[o * L.nin + i] * a[i]
        out[o] = l < this.layers.length - 1 ? Math.tanh(z) : z
      }
      a = out
      acts.push(a)
    })
    const mx = Math.max(a[0], a[1])
    const e0 = Math.exp(a[0] - mx)
    const e1 = Math.exp(a[1] - mx)
    return { p1: e1 / (e0 + e1), acts }
  }

  accuracy(pts: Point[]) {
    const Ws = this.quantized()
    let ok = 0
    for (const p of pts) if ((this.forward(p.x, p.y, Ws).p1 > 0.5 ? 1 : 0) === p.c) ok++
    return ok / pts.length
  }

  // one full-batch Adam step; forward uses fake-quantized weights (STE)
  step(pts: Point[], lr = 0.02) {
    const Ws = this.quantized()
    const gW = this.layers.map((L) => new Float64Array(L.W.length))
    const gb = this.layers.map((L) => new Float64Array(L.b.length))
    for (const p of pts) {
      const { p1, acts } = this.forward(p.x, p.y, Ws)
      let delta = [1 - p1 - (p.c === 0 ? 1 : 0), p1 - p.c]
      for (let l = this.layers.length - 1; l >= 0; l--) {
        const L = this.layers[l]
        const ain = acts[l]
        const prev = new Array(L.nin).fill(0)
        for (let o = 0; o < L.nout; o++) {
          gb[l][o] += delta[o]
          for (let i = 0; i < L.nin; i++) {
            gW[l][o * L.nin + i] += delta[o] * ain[i]
            prev[i] += Ws[l][o * L.nin + i] * delta[o]
          }
        }
        if (l > 0) delta = prev.map((d, i) => d * (1 - ain[i] * ain[i]))
      }
    }
    this.t++
    const b1 = 0.9
    const b2 = 0.999
    const n = pts.length
    this.layers.forEach((L, l) => {
      adam(L.W, gW[l], this.m[2 * l], this.v[2 * l], lr, b1, b2, this.t, n)
      adam(L.b, gb[l], this.m[2 * l + 1], this.v[2 * l + 1], lr, b1, b2, this.t, n)
    })
  }
}

function adam(w: Float64Array, g: Float64Array, m: Float64Array, v: Float64Array, lr: number, b1: number, b2: number, t: number, n: number) {
  for (let i = 0; i < w.length; i++) {
    const gi = g[i] / n
    m[i] = b1 * m[i] + (1 - b1) * gi
    v[i] = b2 * v[i] + (1 - b2) * gi * gi
    const mh = m[i] / (1 - b1 ** t)
    const vh = v[i] / (1 - b2 ** t)
    w[i] -= (lr * mh) / (Math.sqrt(vh) + 1e-8)
  }
}

// uniform symmetric per-layer quantization; 1 bit = sign × mean |w| (binary)
export function quantize(W: Float64Array, bits: number): Float64Array {
  if (bits >= 16) return W
  let mx = 0
  let mean = 0
  for (const w of W) {
    mx = Math.max(mx, Math.abs(w))
    mean += Math.abs(w)
  }
  mean /= W.length
  if (bits === 1) return W.map((w) => (w >= 0 ? mean : -mean))
  const levels = 2 ** (bits - 1) - 1
  // clip outliers at low bit-widths so the few levels go where the weights are
  const clip = bits <= 4 ? Math.min(mx, (1.2 + 0.4 * bits) * mean) : mx
  const scale = clip / levels || 1
  return W.map((w) => Math.max(-levels, Math.min(levels, Math.round(w / scale))) * scale)
}
