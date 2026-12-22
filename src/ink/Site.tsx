import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react'
import { education, experience } from '../content/experience'
import { CALL } from '../content/projects'
import { site } from '../content/site'
import { work, type Work } from '../content/work'
import { Engine, still, type World } from './engine'
import * as snd from './sound'
import { bits, globe, ingest, kick, money, paper, voice, type Bits, type Kick } from './worlds/scenes'
import { makeHome, type Home } from './worlds/home'
import './site.css'

type Page = 'home' | 'who' | string
const LEVELS = [16, 8, 6, 5, 4, 3, 2, 1]

function parse(path: string): Page {
  const p = path.replace(/\/+$/, '')
  if (p === '/who' || p === '/about' || p === '/experience') return 'who'
  if (p === '/lab') return 'below-four-bits'
  if (p.startsWith('/projects')) return work.find((w) => p.endsWith('/' + w.id))?.id ?? work[0].id
  return 'home'
}
const pathOf = (p: Page) => (p === 'home' ? '/' : p === 'who' ? '/who' : `/projects/${p}`)

const BANGS = [
  'I run AI and Data Science at FarMart. I also made this page edible.',
  'Universe 2. Same guy, different ink.',
  'Universe 3. Gravity still works. I checked.',
  'Universe 4. The gradients vanished. I did not.',
  'Universe 5. You may also read about the work. No pressure. Well, 101 kPa.',
  'Universe 6. You would do well in reinforcement learning.',
]

// what the robot says as its weights are crushed
const SAYS: Record<number, [string, string]> = {
  16: ['get_weather(city="Jaipur")', 'Tool called.'],
  8: ['get_weather(city="Jaipur")', 'Tool called.'],
  6: ['get_weather(city="Jaipur")', 'Tool called. Sweating slightly.'],
  5: ['get_weather(city="Jaipu")', 'Tool called, technically.'],
  4: ['get_weather(city=', 'Lost its train of thought.'],
  3: ['Sure! I will now check the weather.', 'It did not check the weather.'],
  2: ['The weather is weather.', 'No tool. Full confidence.'],
  1: ['yes', 'Ready for management.'],
}
function crushNumber(s: string, b: number) {
  if (b >= 8) return s
  return s.replace(/[\d,.]+/, (m) => {
    const n = parseFloat(m.replace(/,/g, ''))
    if (b === 1) return '1'
    const digits = b >= 6 ? 3 : b >= 4 ? 2 : 1
    const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) + 1 - digits))
    return (b === 2 ? Math.pow(10, Math.floor(Math.log10(n))) : Math.round(n / p) * p).toLocaleString('en-US')
  })
}
const crushWord = (s: string, b: number) => (b >= 4 ? s : b === 1 ? 'Bit' : s.replace(b === 2 ? /[aeiouwr]/g : /[aeiou]/g, ''))

export default function Site() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const eng = useRef<Engine | null>(null)
  const worlds = useRef<Record<string, World>>({})
  const [page, setPage] = useState<Page>(() => parse(location.pathname))
  const pageRef = useRef(page)
  const [flat, setFlat] = useState(false)
  const [uni, setUni] = useState(1)
  const [hover, setHover] = useState<string | null>(null)
  const [b, setB] = useState(16)
  const [ups, setUps] = useState(0)
  const [more, setMore] = useState(false)
  const lock = useRef(0)

  const show = useCallback((to: Page, push = true) => {
    if (to === pageRef.current) return
    if (push) history.pushState(null, '', pathOf(to))
    pageRef.current = to
    root.current?.classList.add('is-leaving')
    lock.current = performance.now() + 1300
    const swap = () => {
      setPage(to)
      setMore(false)
      setHover(null)
      root.current?.classList.remove('is-leaving')
      document.title = to === 'home' ? 'Vedansh Kapoor. AI & Data Science' : `${work.find((w) => w.id === to)?.title ?? 'Who'}. Vedansh Kapoor`
    }
    const e = eng.current
    if (e) e.go(worlds.current[to], swap)
    else swap()
  }, [])

  useEffect(() => {
    let e: Engine
    try {
      e = new Engine(canvas.current!)
    } catch {
      setFlat(true)
      return
    }
    eng.current = e
    const home = makeHome()
    const bt = bits()
    const kk = kick()
    worlds.current = { home, rapidvoice: voice(), rapidingest: ingest(), 'document-ai': paper(), tracex: money(), 'below-four-bits': bt, geostocks: globe(), who: kk }
    bt.onBits = setB
    kk.onCount = setUps
    home.onPick = (id) => show(id)
    home.onHoverBody = setHover
    home.onBang = setUni
    let eating = false
    let boxes: { el: HTMLElement; x: number; y: number; d: number }[] = []
    home.onEat = (c, hx, hy) => {
      if (c > 0 && !eating) {
        eating = true
        boxes = [...root.current!.querySelectorAll<HTMLElement>('[data-eat]')].map((el) => {
          const r = el.getBoundingClientRect()
          return { el, x: r.x + r.width / 2, y: r.y + r.height / 2, d: Math.hypot(r.x + r.width / 2 - hx * innerWidth, r.y + r.height / 2 - hy * innerHeight) / Math.hypot(innerWidth, innerHeight) }
        })
      }
      if (!eating) return
      for (const o of boxes) {
        if (c <= 0) {
          o.el.style.transition = 'transform .7s cubic-bezier(.2,1.7,.4,1), opacity .12s'
          o.el.style.transform = ''
          o.el.style.opacity = ''
          continue
        }
        const p = Math.min(1, Math.max(0, (c - 0.1 - o.d * 0.65) / 0.42)), f = p * p
        o.el.style.transition = 'none'
        o.el.style.transform = `translate(${(hx * innerWidth - o.x) * f}px,${(hy * innerHeight - o.y) * f}px) rotate(${f * 150 + (c * 6 * Math.sin(o.x))}deg) scale(${1 - f * 0.97}, ${(1 - f * 0.97) * (1 + p * (1 - p) * 1.6)})`
        o.el.style.opacity = p >= 1 ? '0' : '1'
      }
      if (c <= 0) eating = false
    }
    e.go(worlds.current[pageRef.current], undefined, true)
    e.start()
    if (import.meta.env.DEV) Object.assign(window, { __e: e, __w: worlds.current })

    const move = (ev: PointerEvent) => e.aim(ev.clientX, ev.clientY)
    const down = (ev: PointerEvent) => {
      snd.wake()
      e.aim(ev.clientX, ev.clientY)
      if (ev.target !== canvas.current) return
      if (e.world.tap?.(e.cast(), e) && pageRef.current !== 'document-ai') return
      e.held = true
    }
    const up = () => (e.held = false)
    const onPop = () => show(parse(location.pathname), false)
    const vis = () => (e.held = false)
    addEventListener('pointermove', move)
    addEventListener('pointerdown', down)
    for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up)
    document.addEventListener('visibilitychange', vis)
    addEventListener('popstate', onPop)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', down)
      for (const n of ['pointerup', 'pointercancel', 'blur']) removeEventListener(n, up)
      document.removeEventListener('visibilitychange', vis)
      removeEventListener('popstate', onPop)
      e.dispose()
    }
  }, [show])

  // arrows and the wheel walk through the work
  const at = work.findIndex((w) => w.id === page)
  useEffect(() => {
    const order: Page[] = ['home', ...work.map((w) => w.id), 'who']
    const turn = (d: number) => {
      const n = order.indexOf(pageRef.current) + d
      if (n >= 0 && n < order.length) show(order[n])
    }
    const key = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).matches?.('input')) return
      if (ev.key === 'ArrowRight') turn(1)
      else if (ev.key === 'ArrowLeft') turn(-1)
      else if (ev.key === 'Escape') show('home')
    }
    const wheel = (ev: WheelEvent) => {
      if (Math.abs(ev.deltaY) < 24 || performance.now() < lock.current || (ev.target as HTMLElement).closest?.('.scrolls')) return
      turn(ev.deltaY > 0 ? 1 : -1)
    }
    addEventListener('keydown', key)
    addEventListener('wheel', wheel, { passive: true })
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('wheel', wheel)
    }
  }, [show])

  const go = (to: Page) => (ev: MouseEvent) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return
    ev.preventDefault()
    show(to)
  }
  const highlight = (id: string | null) => {
    const h = worlds.current.home as Home | undefined
    if (h) h.highlight = id
  }
  const setBits = (n: number) => {
    const w = worlds.current['below-four-bits'] as Bits | undefined
    if (w) w.manual = true
    if (eng.current) eng.current.bits = n
    snd.wake()
    snd.thunk(0.4 + n / 12)
    setB(n)
  }
  const hold = (on: boolean) => {
    snd.wake()
    if (eng.current) eng.current.held = on
  }
  const w = work[at]
  const low = page === 'below-four-bits' ? b : 16

  return (
    <div className={`site${flat ? ' site--flat' : ''}`} ref={root}>
      <canvas ref={canvas} className="stage-ink" aria-hidden="true" />
      <nav className="top" aria-label="Main">
        {page !== 'home' && <a href="/" onClick={go('home')} className="chip">Vedansh Kapoor</a>}
        <span className="top__right" data-eat>
          {page === 'home' && <a className="chip" href={pathOf(work[0].id)} onClick={go(work[0].id)}>Work</a>}
          <a className="chip" href="/who" onClick={go('who')} aria-current={page === 'who' ? 'page' : undefined}>Who</a>
          <a className="chip" href={`mailto:${site.email}`}>Email</a>
          <Mute />
        </span>
      </nav>

      {page === 'home' && (
        <main className="home">
          <h1 className={flat ? 'flatname' : 'sr'}>Vedansh Kapoor</h1>
          <div className="home__say">
            <p className="say" data-eat key={uni} aria-live="polite">{BANGS[(uni - 1) % BANGS.length]}</p>
            {!flat && (
              <button
                className="hold" data-eat
                onPointerDown={() => hold(true)}
                onKeyDown={(ev) => (ev.key === ' ' || ev.key === 'Enter') && !ev.repeat && hold(true)}
                onKeyUp={() => hold(false)}
                onContextMenu={(ev) => ev.preventDefault()}
              >
                Hold to destroy everything
              </button>
            )}
          </div>
          <ul className="strip">
            {work.map((x) => (
              <li key={x.id} data-eat>
                <a href={pathOf(x.id)} onClick={go(x.id)} className={hover === x.id ? 'is-hot' : ''} onPointerEnter={() => highlight(x.id)} onPointerLeave={() => highlight(null)} onFocus={() => highlight(x.id)} onBlur={() => highlight(null)}>
                  <b>{x.title}</b>
                  <span>{x.brag}</span>
                </a>
              </li>
            ))}
          </ul>
        </main>
      )}

      {w && (
        <main className="work" key={w.id}>
          <div className="work__text scrolls-sm">
            <p className="org">{w.org}</p>
            <h1>{crushWord(w.title, low)}</h1>
            <p className="line">{w.line}</p>
            {w.id === 'below-four-bits' && <Crusher b={b} set={setBits} />}
            <dl className="facts">
              {w.facts.map(([n, l]) => (
                <div key={l}>
                  <dt>{crushNumber(n, low)}</dt>
                  <dd>{l}</dd>
                </div>
              ))}
            </dl>
            <div className="acts">
              <Gesture w={w} eng={eng} worlds={worlds} />
              <button className="btn btn--plain" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Close' : 'How it works'}</button>
              {w.links.map((l) => (
                <a key={l.href} className="btn btn--plain" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              ))}
            </div>
          </div>
          {w.id === 'below-four-bits' && (
            <figure className={`bubble bubble--${b}`}>
              <blockquote>{SAYS[b][0]}</blockquote>
              <figcaption>{SAYS[b][1]}</figcaption>
            </figure>
          )}
          {more && (
            <section className="more scrolls" aria-label={`${w.title}, in more detail`}>
              {w.more.map((p) => <p key={p}>{p}</p>)}
            </section>
          )}
          <Next to={work[at + 1]?.id ?? 'who'} label={work[at + 1]?.title ?? 'Who built this'} go={go} />
        </main>
      )}

      {page === 'who' && (
        <main className="who">
          <div className="who__sheet scrolls">
            <h1>Physics nerd. Builds AI. Ships it.</h1>
            <p>
              I run the AI and Data Science vertical at FarMart: I pick what we build, then I build it. Voice agents, LLM pipelines, document AI, all in production.
              Before that, the physics olympiad cohort of 2020, IIT Bhilai, and a computer vision fellowship at IIT Bombay.
            </p>
            <p>Off the clock it is anime, football, and arguing that attention is a very expensive spring.</p>
            <h2>Trophies</h2>
            <ul className="wins">
              <li><b>1st in India</b> iDEA Hackathon 2.0, Union Bank of India</li>
              <li><b>Top 0.5%</b> Amazon ML Challenge, rank 334 of 66,800</li>
              <li><b>Winner</b> Hack-A-Sol 2024, IIIT Raipur</li>
              <li><b>2020</b> International Physics Olympiad cohort, KVPY fellow</li>
            </ul>
            <h2>Where</h2>
            {experience.map((j) => (
              <article key={j.start + String(j.company)}>
                <h3>{j.company as string}</h3>
                <p className="when">{j.role as string}, {j.start} to {j.end}</p>
                <ul>{j.bullets.map((x) => <li key={x as string}>{rich(x as string, go)}</li>)}</ul>
              </article>
            ))}
            {education.map((s) => (
              <article key={s.school as string}>
                <h3>{s.school as string}</h3>
                <p className="when">{s.degree as string}, {s.start} to {s.end}</p>
              </article>
            ))}
            <p className="bye">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              {site.links.slice(0, 2).map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
              <a href="/desk">The quiet version of this site</a>
            </p>
          </div>
          {!flat && <p className="ups" aria-live="polite">{ups ? <><b>{ups}</b> {ups === 1 ? 'keepy-uppy' : 'keepy-uppies'}</> : 'Keep the ball up'}</p>}
        </main>
      )}
    </div>
  )
}

function rich(s: string, go: (p: Page) => (e: MouseEvent) => void): ReactNode {
  return s.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    return m ? <a key={i} href={m[2]} onClick={go(parse(m[2]))}>{m[1]}</a> : part
  })
}

function Mute() {
  const off = useSyncExternalStore(snd.onSound, snd.isMuted)
  return <button className="chip" onClick={() => { snd.wake(); snd.toggleMute() }}>{off ? 'Sound off' : 'Sound on'}</button>
}

function Next({ to, label, go }: { to: Page; label: string; go: (p: Page) => (e: MouseEvent) => void }) {
  return <a className="next" href={pathOf(to)} onClick={go(to)}>Next: {label}</a>
}

type Ref<T> = { current: T }
function Gesture({ w, eng, worlds }: { w: Work; eng: Ref<Engine | null>; worlds: Ref<Record<string, World>> }) {
  const playing = useSyncExternalStore(snd.onSound, snd.callPlaying)
  const e = () => eng.current
  if (w.id === 'below-four-bits') return null
  if (w.id === 'rapidvoice')
    return <button className="btn" onClick={() => snd.toggleCall(CALL)}>{playing ? 'Hang up' : 'Pick up a real call'}</button>
  if (w.id === 'document-ai')
    return (
      <button className="btn" onPointerDown={() => e() && (e()!.held = true)} onKeyDown={(k) => (k.key === ' ' || k.key === 'Enter') && e() && (e()!.held = true)} onKeyUp={() => e() && (e()!.held = false)} onContextMenu={(k) => k.preventDefault()}>
        {w.gesture}
      </button>
    )
  return (
    <button
      className="btn"
      onClick={() => {
        const n = e()
        if (!n) return
        snd.wake()
        if (w.id === 'geostocks') n.pointer.set(n.view.phone ? 0 : 0.38, n.view.phone ? 0.45 : 0)
        worlds.current[w.id].tap?.(n.cast(), n)
      }}
    >
      {w.gesture}
    </button>
  )
}

function Crusher({ b, set }: { b: number; set: (n: number) => void }) {
  return (
    <label className="crusher">
      <span>Bits per weight: <b>{b}</b></span>
      <input type="range" min={0} max={7} step={1} value={LEVELS.indexOf(b)} aria-valuetext={`${b} bits`} onChange={(ev) => set(LEVELS[+ev.target.value])} />
      <small>A cartoon of the finding. The real one took 148,168 steps.</small>
    </label>
  )
}
export type { Kick }
export { still }
