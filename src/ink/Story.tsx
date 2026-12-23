import type { ReactNode } from 'react'
import type { Work } from '../content/work'

/** Where the reader is, in the rig's units. Each section declares its own `data-p`. */
export function storyAt(el: HTMLElement) {
  const mid = el.scrollTop + el.clientHeight * 0.5
  const marks = [...el.querySelectorAll<HTMLElement>('[data-p]')].map((s) => ({ p: Number(s.dataset.p), y: s.offsetTop + s.offsetHeight / 2 }))
  if (mid <= marks[0].y) return marks[0].p
  for (let i = 1; i < marks.length; i++) if (mid < marks[i].y) {
    const a = marks[i - 1], b = marks[i]
    return a.p + ((mid - a.y) / (b.y - a.y)) * (b.p - a.p)
  }
  return marks[marks.length - 1].p
}

/** The case study: plain HTML that scrolls over the cubes. */
export function Story({ w, children }: { w: Work; children: ReactNode }) {
  const s = w.story, S = s.stages.length
  return (
    <>
      <section className="ch ch--scale" data-p="0">
        <div className="panel">
          <h2>The problem</h2>
          <p className="big"><b>{s.word}</b> {s.scale}</p>
          {s.problem.map((x) => <p key={x}>{x}</p>)}
        </div>
      </section>
      <section className="ch ch--system" data-p="1">
        <div className="panel">
          <h2>How it works</h2>
          <p>{s.system}</p>
        </div>
      </section>
      {s.stages.map((x, i) => (
        <section className="ch ch--stage" data-p={i + 2} key={x.name}>
          <div className="panel">
            <p className="step"><b>{i + 1}</b> of {S}</p>
            <h3>{x.name}</h3>
            <p>{x.text}</p>
          </div>
        </section>
      ))}
      <section className="ch ch--hard" data-p={S + 2}>
        <h2 className="shout">The hard parts</h2>
        {s.hard.map((x) => (
          <div className="panel" key={x.title}>
            <h3>{x.title}</h3>
            <p>{x.text}</p>
          </div>
        ))}
      </section>
      <section className="ch ch--results" data-p={S + 3}>
        <div className="panel">
          <h2>What happened</h2>
          <p className="big">{s.outcome}</p>
          <table className="sr"><tbody>{s.bars.map((b) => <tr key={b.label}><th>{b.label}</th><td>{b.show}</td></tr>)}</tbody></table>
          <dl className="got">
            {s.results.map(([n, l]) => <div key={n}><dt>{n}</dt><dd>{l}</dd></div>)}
          </dl>
        </div>
      </section>
      <section className="ch ch--end" data-p={S + 4}>
        <div className="panel">
          <h2>My part</h2>
          <p>{s.role}</p>
          <p className="stack"><b>Built with</b> {s.stack}{w.aka && <><br /><b>Also known as</b> {w.aka}</>}</p>
        </div>
        <div className="acts">{children}</div>
      </section>
    </>
  )
}
