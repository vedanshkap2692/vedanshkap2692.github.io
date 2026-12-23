import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react'
import { also, glance, jobs, skills, wins } from '../content/about'
import { CALL } from '../content/projects'
import { site } from '../content/site'
import { work, type Work } from '../content/work'
import { Engine, still, type World } from './engine'
import { dayOf, liveYear, nice, stats, year } from './github'
import * as snd from './sound'
import { makeCity, type City } from './worlds/city'
import { freekick, type FreeKick, type Outcome } from './worlds/freekick'
import { bits, globe, ingest, kick, money, paper, voice, type Bits, type Kick } from './worlds/scenes'
import { makeHome, type Home } from './worlds/home'
import { makeRig, type Label, type Rig } from './worlds/rig'
import { Story, storyAt } from './Story'
import './site.css'

type Page = 'home' | 'who' | string
const TOUCH = matchMedia('(hover: none)').matches
const LEVELS = [16, 8, 6, 5, 4, 3, 2, 1]

function parse(path: string): Page {
  const p = path.replace(/\/+$/, '')
  if (p === '/who' || p === '/about' || p === '/experience') return 'who'
  if (p === '/github' || p === '/play') return p.slice(1)
  if (p === '/lab') return 'below-four-bits'
  if (p.startsWith('/projects')) return work.find((w) => p.endsWith('/' + w.id))?.id ?? work[0].id
  return 'home'
}
const pathOf = (p: Page) => (p === 'home' ? '/' : p === 'who' ? '/about' : p === 'github' || p === 'play' ? `/${p}` : `/projects/${p}`)

const ORDER: Page[] = ['home', ...work.map((w) => w.id), 'github', 'who', 'play']
const NAMES: Record<string, string> = { home: 'Home', github: 'A year on GitHub', who: 'About Vedansh', play: 'Free kick', ...Object.fromEntries(work.map((w) => [w.id, w.short])) }

const HELLO = 'I build AI that does real jobs: negotiating by phone, filing paperwork, catching money launderers.'
const BANGS = [
  HELLO,
  'Universe 2. Same guy, different ink.',
  'Universe 3. Gravity still works. I checked.',
  'Universe 4. The gradients vanished. I did not.',
  'Universe 5. You may also read about the work. No pressure. Well, 101 kPa.',
  'Universe 6. You would do well in reinforcement learning.',
]

// the hands-free tour: one scene, one sentence, move on
const year0 = stats(year)
const TOUR: { page: Page; say: string; sub: string; ms: number }[] = [
  ...work.map((w) => ({ page: w.id, say: w.tour[0], sub: w.tour[1], ms: w.id === 'below-four-bits' ? 5000 : 4400 })),
  { page: 'github', say: 'Every tower is one day of my year in code.', sub: `${year0.total} pieces of work logged on GitHub`, ms: 6200 },
]

const ENDS: Record<Outcome, string> = {
  goal: 'GOAL', saved: 'Saved by a robot', eaten: 'Swallowed. Aim wider.', wide: 'Into the crowd', orbit: 'It is a satellite now',
}

const RAIL = [['Overview', '.hero'], ['Problem', '.ch--scale'], ['System', '.ch--system'], ['Decisions', '.ch--hard'], ['Results', '.ch--results']] as const

// what the robot says as its weights are crushed
const SAYS: Record<number, [string, string]> = {
  16: ['get_weather(city="Jaipur")', 'Asked for the weather. Correct.'],
  8: ['get_weather(city="Jaipur")', 'Half the size. Still correct.'],
  6: ['get_weather(city="Jaipur")', 'Correct. Sweating slightly.'],
  5: ['get_weather(city="Jaipu")', 'Jaipu is not a city.'],
  4: ['get_weather(city=', 'Lost its train of thought.'],
  3: ['Sure! I will now check the weather.', 'It did not check the weather.'],
  2: ['The weather is weather.', 'Wrong. Full confidence.'],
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
  const [chapter, setChapter] = useState(0)
  const pins = useRef<HTMLDivElement>(null)
  const edge = useRef(0)
  const [tour, setTour] = useState<number | null>(null)
  const [cal, setCal] = useState(year)
  const [day, setDay] = useState<{ i: number; x: number; y: number } | null>(null)
  const [shot, setShot] = useState<{ o: Outcome; goals: number } | null>(null)
  const [goals, setGoals] = useState(0)
  const months = useRef<HTMLDivElement>(null)
  const lock = useRef(0)
  const stage = useRef<string>(page)

  const show = useCallback((to: Page, push: boolean | 'swap' = true) => {
    if (to === pageRef.current) return
    if (push === 'swap') history.replaceState(null, '', pathOf(to))
    else if (push) history.pushState(null, '', pathOf(to))
    pageRef.current = to
    stage.current = to
    root.current?.classList.add('is-leaving')
    lock.current = performance.now() + 1300
    const swap = () => {
      setPage(to)
      setChapter(0)
      setHover(null)
      setShot(null)
      setUps(0)
      root.current?.classList.remove('is-leaving')
      document.title = to === 'home' ? 'Vedansh Kapoor. AI & Data Science' : `${NAMES[to]}. Vedansh Kapoor`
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
    const city = makeCity()
    const fk = freekick()
    worlds.current = { home, rapidvoice: voice(), rapidingest: ingest(), 'document-ai': paper(), tracex: money(), 'below-four-bits': bt, geostocks: globe(), who: kk, github: city, play: fk }
    bt.onBits = setB
    kk.onCount = setUps
    fk.onEnd = (o, n) => { setShot({ o, goals: n }); setGoals(n) }
    fk.onAim = () => setShot(null)
    city.onDay = (i, x, y) => setDay(i === null ? null : { i, x, y })
    city.onMonths = (l) => {
      const el = months.current
      if (!el) return
      while (el.childElementCount < l.length) el.append(document.createElement('span'))
      ;[...el.children].forEach((c, i) => {
        const m = l[i], b = c as HTMLElement
        b.hidden = !m
        if (!m) return
        if (b.textContent !== m.name) b.textContent = m.name
        b.style.transform = `translate(${m.x * innerWidth}px,${m.y * innerHeight}px)`
      })
    }
    const rig = makeRig()
    worlds.current.rig = rig
    rig.onLabels = (l: Label[]) => {
      const el = pins.current
      if (!el) return
      while (el.childElementCount < l.length) el.append(document.createElement('span'))
      ;[...el.children].forEach((c, i) => {
        const m = l[i], b = c as HTMLElement
        b.hidden = !m
        if (!m) return
        if (b.textContent !== m.text) b.textContent = m.text
        const k = `pin pin--${m.kind}${m.hot ? ' is-hot' : ''}`
        if (b.className !== k) b.className = k
        b.style.transform = `translate(${m.x * innerWidth}px,${m.y * innerHeight}px) translate(-50%,-50%)`
      })
    }
    void liveYear().then((y) => { city.setYear(y); setCal(y) }, () => {})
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
    // for the share image: /?settled skips the intro
    if (import.meta.env.DEV && location.search === '?settled') {
      const settle = () => { for (let i = 0; i < 240; i++) e.step(1 / 60) }
      settle()
      addEventListener('resize', settle)
    }

    const move = (ev: PointerEvent) => e.aim(ev.clientX, ev.clientY)
    const down = (ev: PointerEvent) => {
      snd.wake()
      e.aim(ev.clientX, ev.clientY)
      const el = ev.target as HTMLElement
      const open = el === canvas.current || (ev.pointerType === 'mouse' && !!el.closest('.story') && !el.closest('a,button,input,label,h1,p,.panel'))
      if (!open) return
      setTour(null)
      if (e.world.tap?.(e.cast(), e) && !(pageRef.current === 'document-ai' && e.world !== worlds.current.rig)) return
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
    const turn = (d: number) => {
      const n = ORDER.indexOf(pageRef.current) + d
      setTour(null)
      if (n >= 0 && n < ORDER.length) show(ORDER[n])
    }
    const key = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).matches?.('input')) return
      const st = document.querySelector<HTMLElement>('.story')
      if (st && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
        if (!st.contains(document.activeElement)) st.scrollBy({ top: (ev.key === 'ArrowDown' ? 0.7 : -0.7) * innerHeight, behavior: still ? 'auto' : 'smooth' })
      } else if (ev.key === 'ArrowRight') turn(1)
      else if (ev.key === 'ArrowLeft') turn(-1)
      else if (ev.key === 'Escape') { setTour(null); show('home') }
    }
    const wheel = (ev: WheelEvent) => {
      const st = (ev.target as HTMLElement).closest?.<HTMLElement>('.story')
      if (st) { // a page change needs a fresh push against the end, not leftover momentum
        const end = ev.deltaY < 0 ? st.scrollTop <= 1 : st.scrollTop + st.clientHeight >= st.scrollHeight - 2
        const calm = performance.now() - edge.current > 260
        edge.current = performance.now()
        if (!end || !calm) return
      }
      if (Math.abs(ev.deltaY) < 24 || performance.now() < lock.current || (!st && (ev.target as HTMLElement).closest?.('.scrolls'))) return
      turn(ev.deltaY > 0 ? 1 : -1)
    }
    addEventListener('keydown', key)
    addEventListener('wheel', wheel, { passive: true })
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('wheel', wheel)
    }
  }, [show])

  /** do this scene's one trick */
  const perform = useCallback((id: Page) => {
    const n = eng.current
    if (!n) return
    if (id === 'geostocks') n.pointer.set(n.view.phone ? 0 : 0.38, n.view.phone ? 0.45 : 0)
    worlds.current[id].tap?.(n.cast(), n)
  }, [])
  useEffect(() => {
    if (tour === null) return
    const s = TOUR[tour]
    if (!s) {
      setTour(null)
      show('who', 'swap')
      return
    }
    show(s.page, tour ? 'swap' : true)
    const own = ['rapidingest', 'document-ai', 'geostocks'].includes(s.page) // the others start by themselves
    const a = own ? setTimeout(() => perform(s.page), 1900) : 0
    const b = setTimeout(() => setTour(tour + 1), s.ms)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [tour, show, perform])

  /** the scroll position is the timeline: it picks the world and drives the cubes */
  const onStory = (el: HTMLElement) => {
    const x = work.find((k) => k.id === pageRef.current), e = eng.current, rig = worlds.current.rig as Rig | undefined
    if (!x || !e || !rig) return
    const p = storyAt(el)
    setChapter(p < -0.5 ? 0 : p < 0.5 ? 1 : p < x.story.stages.length + 1.5 ? 2 : p < x.story.stages.length + 2.5 ? 3 : 4)
    rig.p = Math.max(0, p)
    const to = p > -0.5 ? 'rig' : x.id
    if (stage.current === to || root.current?.classList.contains('is-leaving')) return
    stage.current = to
    if (to === 'rig') rig.show(x.story, x.spot)
    snd.stopCall()
    e.go(worlds.current[to])
  }
  const jump = (sel: string) => {
    const el = document.querySelector<HTMLElement>('.story'), to = el?.querySelector<HTMLElement>(sel)
    if (el && to) el.scrollTo({ top: to.offsetTop + to.offsetHeight / 2 - el.clientHeight / 2, behavior: still ? 'auto' : 'smooth' })
  }

  const go = (to: Page) => (ev: MouseEvent) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return
    ev.preventDefault()
    setTour(null)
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
  const st = stats(cal)
  const next = ORDER[ORDER.indexOf(page) + 1]
  const low = page === 'below-four-bits' ? b : 16

  return (
    <div className={`site${flat ? ' site--flat' : ''}${tour !== null ? ' is-touring' : ''}`} ref={root}>
      <canvas ref={canvas} className="stage-ink" aria-hidden="true" />
      <nav className="top" aria-label="Main">
        {page !== 'home' && <a href="/" onClick={go('home')} className="chip chip--home"><span>Vedansh Kapoor</span><span>Home</span></a>}
        <span className="top__right" data-eat>
          <a className="chip" href="/about" onClick={go('who')} aria-current={page === 'who' ? 'page' : undefined}>About</a>
          <a className="chip" href="/github" onClick={go('github')} aria-current={page === 'github' ? 'page' : undefined}>GitHub</a>
          <a className="chip" href="/play" onClick={go('play')} aria-current={page === 'play' ? 'page' : undefined}>Play</a>
          <a className="chip" href={`mailto:${site.email}`}>Email me</a>
          <Mute />
        </span>
      </nav>

      {page === 'home' && (
        <main className="home">
          <h1 className={flat ? 'flatname' : 'sr'}>Vedansh Kapoor</h1>
          <div className="home__say">
            <div className="intro" data-eat>
              <p className="say" key={uni} aria-live="polite">{BANGS[(uni - 1) % BANGS.length]}</p>
              <p className="sub">I own AI and data science at FarMart, a company that trades farm produce across India.</p>
            </div>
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
            {!flat && <button className="hold hold--tour" data-eat onClick={() => { snd.wake(); setTour(0) }}>Show me around <small>A 35-second tour</small></button>}
          </div>
          <ul className="strip">
            {work.map((x) => (
              <li key={x.id} data-eat>
                <a href={pathOf(x.id)} onClick={go(x.id)} className={hover === x.id ? 'is-hot' : ''} onPointerEnter={() => highlight(x.id)} onPointerLeave={() => highlight(null)} onFocus={() => highlight(x.id)} onBlur={() => highlight(null)}>
                  <b>{x.short}</b>
                  <span>{x.brag}</span>
                </a>
              </li>
            ))}
          </ul>
        </main>
      )}

      {w && (
        <main className="work" key={w.id}>
          <div className="pins" ref={pins} aria-hidden="true" />
          <div className="story scrolls" tabIndex={-1} onScroll={(ev) => onStory(ev.currentTarget)}>
            <section className="hero" data-p="-1">
              <div className="work__text">
                <p className="org">Project {at + 1} of {work.length}. {w.org}</p>
                <h1 aria-label={w.title}>{crushWord(w.title, low).split(' ').map((x, i) => <span key={i} style={{ animationDelay: `${0.32 + i * 0.07}s` }}>{x} </span>)}</h1>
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
                  <button className="btn" onClick={() => jump('.ch--scale')}>See how it works</button>
                  <Gesture w={w} eng={eng} perform={perform} />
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
              <Next to={next} go={go} />
            </section>
            <Story w={w}>
              <a className="btn" href={pathOf(next)} onClick={go(next)}>Next: {NAMES[next]}</a>
              <a className="btn btn--plain" href={`mailto:${site.email}`}>Email me about this</a>
              {w.links.map((l) => <a key={l.href} className="btn btn--plain" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
            </Story>
          </div>
          <ol className="rail" aria-label="Chapters">
            {RAIL.map(([name, sel], i) => <li key={name}><button aria-current={chapter === i ? 'step' : undefined} onClick={() => jump(sel)}>{name}</button></li>)}
          </ol>
        </main>
      )}

      {page === 'who' && (
        <main className="who">
          <div className="who__sheet scrolls">
            <h1>Hi, I’m Vedansh.</h1>
            <p className="lead">I build AI that takes over slow, repetitive work, and I run it in the real world. So far it has made about 7,000 phone calls and filed over 10 million rupees of claims.</p>
            <dl className="glance">
              {glance.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}
            </dl>
            <p className="reach">
              <a className="btn" href={`mailto:${site.email}`}>Email me</a>
              {site.links.slice(0, 2).map((l) => <a key={l.href} className="btn btn--plain" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
            </p>
            <h2>What I’ve won</h2>
            <ul className="wins">
              {wins.map(([k, x, to]) => <li key={k}><b>{k}</b><span>{x}{to && <> <a href={to} onClick={go(parse(to))}>See it</a></>}</span></li>)}
            </ul>
            <h2>What I’m good at</h2>
            <ul className="wins">
              {skills.map(([k, x]) => <li key={k}><b>{k}</b><span>{x}</span></li>)}
            </ul>
            <h2>Where I’ve worked</h2>
            {jobs.map((j) => (
              <article key={j.where}>
                <h3>{j.where}</h3>
                <p className="when">{j.what}. {j.when}.</p>
                <ul>{j.did.map((x) => <li key={x}>{rich(x, go)}</li>)}</ul>
              </article>
            ))}
            <h2>Smaller things I’ve built</h2>
            <ul className="wins">
              {also.map((x) => <li key={x.name}><b><a href={x.href} target="_blank" rel="noreferrer">{x.name}</a></b><span>{x.what}</span></li>)}
            </ul>
            <h2>When I’m not working</h2>
            <p>Football, anime, and explaining physics to people who did not ask. Go on, kick the ball.</p>
            <p className="bye">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <a href="/desk">The first version of this site</a>
            </p>
          </div>
          {!flat && <p className="ups" aria-live="polite">{ups ? <><b>{ups}</b> {ups === 1 ? 'keepy-uppy' : 'keepy-uppies'}</> : `${TOUCH ? 'Tap' : 'Click'} the ball. Keep it up.`}</p>}
        </main>
      )}

      {page === 'github' && (
        <main className="code">
          <div className="months" ref={months} aria-hidden="true" />
          <div className="code__text">
            <h1>My year in code</h1>
            <p className="line">GitHub logs every piece of work a programmer saves. This is my real log, live. Each tower is a day, and taller means a busier one.</p>
            <div className="acts">
              {!flat && <button className="btn" onClick={() => { snd.wake(); (worlds.current.github as City).play() }}>Play my year as music</button>}
              <a className="btn btn--plain" href="https://github.com/vedanshkap2692" target="_blank" rel="noreferrer">Open my GitHub</a>
            </div>
          </div>
          <dl className="facts code__facts">
            <div><dt>{st.total}</dt><dd>contributions (saved pieces of work) in a year</dd></div>
            <div><dt>{st.active}</dt><dd>days with work logged</dd></div>
            <div><dt>{st.best}</dt><dd>on my busiest day, {st.bestDay}</dd></div>
          </dl>
          {day && cal.counts[day.i] !== undefined && (
            <p className="tip" style={{ left: Math.min(innerWidth - 110, Math.max(110, day.x * innerWidth)), top: Math.max(110, day.y * innerHeight) }}>
              <b>{cal.counts[day.i] || 'No'}</b> {cal.counts[day.i] === 1 ? 'contribution' : 'contributions'}, {nice(dayOf(cal, day.i))}
            </p>
          )}
          <Next to={next} go={go} />
        </main>
      )}

      {page === 'play' && (
        <main className="play">
          <div className="play__text">
            <h1>{shot ? ENDS[shot.o] : 'Bend it like Einstein'}</h1>
            {!shot && <p className="line">Gravity bends light, so it can bend a free kick. Aim around the black hole, then let go.</p>}
          </div>
          <p className="ups" aria-live="polite">{goals ? <><b>{goals}</b> {goals === 1 ? 'goal' : 'goals'}</> : TOUCH ? 'Drag to aim. Let go to shoot.' : 'Move to aim. Click to shoot.'}</p>
        </main>
      )}

      {tour !== null && TOUR[tour] && (
        <section className="tour" aria-live="polite">
          <div className="tour__say" key={tour}>
            <p>{TOUR[tour].say}</p>
            <p>{TOUR[tour].sub}</p>
          </div>
          <div className="tour__bar">
            {TOUR.map((x, i) => <i key={x.page} className={i < tour ? 'is-done' : i === tour ? 'is-on' : ''} style={{ animationDuration: x.ms + 'ms' }} />)}
            <button className="btn btn--plain" onClick={() => setTour(null)}>Stop here</button>
          </div>
        </section>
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
  return <button className="chip chip--mute" aria-pressed={off} onClick={() => { snd.wake(); snd.toggleMute() }}><span>{off ? 'Sound off' : 'Sound on'}</span></button>
}

function Next({ to, go }: { to: Page; go: (p: Page) => (e: MouseEvent) => void }) {
  return <a className="next" href={pathOf(to)} onClick={go(to)}>Next: {NAMES[to]}</a>
}

type Ref<T> = { current: T }
function Gesture({ w, eng, perform }: { w: Work; eng: Ref<Engine | null>; perform: (id: string) => void }) {
  const playing = useSyncExternalStore(snd.onSound, snd.callPlaying)
  const e = () => eng.current
  if (w.id === 'below-four-bits') return null
  if (w.id === 'rapidvoice')
    return <button className="btn btn--plain" onClick={() => snd.toggleCall(CALL)}>{playing ? 'Hang up' : 'Listen to a real call'}</button>
  if (w.id === 'document-ai')
    return (
      <button className="btn btn--plain" onPointerDown={() => e() && (e()!.held = true)} onKeyDown={(k) => (k.key === ' ' || k.key === 'Enter') && e() && (e()!.held = true)} onKeyUp={() => e() && (e()!.held = false)} onContextMenu={(k) => k.preventDefault()}>
        {w.gesture}
      </button>
    )
  return <button className="btn btn--plain" onClick={() => { snd.wake(); perform(w.id) }}>{w.gesture}</button>
}

function Crusher({ b, set }: { b: number; set: (n: number) => void }) {
  return (
    <label className="crusher">
      <span>Drag to shrink the AI. Bits per number: <b>{b}</b></span>
      <input type="range" min={0} max={7} step={1} value={LEVELS.indexOf(b)} aria-valuetext={`${b} bits`} onChange={(ev) => set(LEVELS[+ev.target.value])} />
      <small>Fewer bits, smaller AI. This is a cartoon of what we found.</small>
    </label>
  )
}
export type { Kick }
export { still }
