// The notebook on the About desk. Newest entry is the open page.

import type { Text } from '../lang'

export type Note = { date: string; title: Text; body: Text }

export const portrait = { src: '/about/portrait.svg', alt: 'A manga-style sticker of Vedansh' }

export const notes: Note[] = [
  {
    date: '2026-12-20',
    title: 'About me',
    body: `Hi, I'm Vedansh. I run the AI & Data Science vertical at FarMart, which mostly means I decide what we build, then build it, then get paged when it misbehaves.

My favourite thing I've made is a voice agent that phones farmers' suppliers in Hindi and books real deals. My second favourite thing is the bug where it confidently invented one. (Fixed. Three causes. Timezones were one of them, obviously.)

Before that: a physics nerd. I was in the IPhO cohort in 2020, which is why every slider on this site is secretly a physical constant. Then IIT Bhilai, a computer-vision fellowship at IIT Bombay, and too many hackathons. We won one: 1st nationally at iDEA 2.0, for TraceX.

Off the clock: anime, football, and arguing that attention is just a very expensive spring system. Kick the ball on the landing page. Change gravity. Break a model in the Lab. I'll wait.`,
  },
  {
    date: '2026-12-12',
    title: 'Things I believe (lightly)',
    body: `Evals before vibes. If a number isn't on blind labels, it's a mood.

Tools beat prompt-stuffing. A model that can look things up doesn't need to remember them, and can't quote yesterday's price.

The boring fix is usually the real one: a timezone, a unit, a field nobody writes.

Below four bits, small agents stop calling tools. I wrote a paper about it, so now it's a belief with a bibliography.`,
  },
]
