import { lazy, Suspense } from 'react'
import { AttentionSprings } from '../lab/AttentionSprings'
import { CrushModel } from '../lab/CrushModel'
import { Pachinko } from '../lab/Pachinko'
import '../lab/lab.css'

// the 3D toy pulls in its own Canvas; load it when the Lab opens
const SculptLoss = lazy(() => import('../lab/SculptLoss').then((m) => ({ default: m.SculptLoss })))

const TOYS = [
  {
    id: 'crush',
    title: 'Crush the model',
    joke: 'Quantization: the art of asking a neural net to do calculus with a crayon.',
    how: 'A 2-16-16-2 network is training live on two interleaved spirals, in your browser. Drag the slider to squeeze its weights from 16 bits down to 1, and watch the decision boundary fall apart. Then hit QAT rescue: it retrains with the quantizer in the loop. At 3–4 bits it claws nearly all of it back; at 2 it limps; at 1 it gives up with dignity.',
    caption: 'My paper “Below Four Bits” asks what this does to tool-calling LLM agents. Spoiler: they stop calling tools.',
    Toy: CrushModel,
  },
  {
    id: 'loss',
    title: 'Sculpt the loss',
    joke: 'Gradient descent is just a ball that believes in itself. Momentum is the same ball after coffee.',
    how: 'A loss landscape with one honest minimum, one tempting local one and a hill in the way. Click to dig pits or raise hills, move the start flag, set the learning rate, then drop SGD, Momentum and Adam from the same spot. Drag to orbit.',
    caption: 'Real update rules on the analytic gradient of the surface you shaped. Crank the learning rate and SGD learns about overshooting.',
    Toy: SculptLoss,
  },
  {
    id: 'attention',
    title: 'Attention, but make it springs',
    joke: 'Attention is all you need. Also a spring constant.',
    how: 'Each token is a mass; each attention weight is a spring, stiffer when attention is stronger. Switch heads and the sentence re-settles into what that head cares about. Grab a token and drag it; physics will politely disagree with you.',
    caption: 'The weights here are hand-authored to show what real heads tend to learn (sarcasm, syntax, coreference). Illustrative, not pulled from a model.',
    Toy: AttentionSprings,
  },
  {
    id: 'pachinko',
    title: 'Next-token pachinko',
    joke: 'Sampling is gambling with better branding.',
    how: 'The bins are candidate next tokens with fixed logits. Temperature reshapes the softmax: cold and the ball almost always rolls to the top choice; hot and it pinballs toward “sentient”. Drop 25 and compare the histogram with the p= labels.',
    caption: 'Bin probabilities are an exact softmax of the logits at your temperature; the bouncing is theatre on top of a real sample.',
    Toy: Pachinko,
  },
]

export function Lab() {
  return (
    <div className="lab">
      <article className="lab__sheet">
        <header className="lab__head">
          <p className="lab__kicker">/lab</p>
          <h1>The Lab — where I break models on purpose</h1>
          <p className="lab__lede">
            I build production AI for a living, which mostly means finding out how things fail before users do. These are the toys I would want
            to play with if I visited someone else's site: small, real simulations of ideas from deep learning, running live in your browser. No
            pre-recorded videos. No server. Mild sarcasm.
          </p>
          <nav className="lab__toc" aria-label="Toys on this page">
            {TOYS.map((t, i) => (
              <a key={t.id} href={`#${t.id}`}>
                {String(i + 1).padStart(2, '0')} {t.title}
              </a>
            ))}
          </nav>
        </header>
        {TOYS.map(({ id, title, joke, how, caption, Toy }, i) => (
          <section key={id} id={id} className="lab__card">
            <div className="lab__cardhead">
              <span className="lab__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2>{title}</h2>
                <p className="lab__joke">{joke}</p>
              </div>
            </div>
            <p className="lab__how">{how}</p>
            <Suspense fallback={<div className="toy toy--loading">Compiling shaders and opinions…</div>}>
              <Toy />
            </Suspense>
            <p className="lab__caption">{caption}</p>
          </section>
        ))}
        <footer className="lab__foot">
          <p>Built with React Three Fiber and hand-rolled TypeScript physics. Every toy pauses when you scroll past it, because GPUs have feelings too.</p>
        </footer>
      </article>
    </div>
  )
}
