// A year of contributions: baked at deploy time, refreshed live in the browser.
import baked from './calendar.json'

export interface Year { from: string; counts: number[] }
export const year: Year = baked

export async function liveYear(): Promise<Year> {
  const r = await fetch('https://github-contributions-api.jogruber.de/v4/vedanshkap2692?y=last', { signal: AbortSignal.timeout(6000), referrerPolicy: 'no-referrer' })
  const c = ((await r.json()) as { contributions: { date: string; count: number }[] }).contributions
  if (!r.ok || c.length < 300 || c.length > 378) throw new Error('unusable feed')
  return { from: c[0].date, counts: c.map((d) => d.count) }
}

export const dayOf = (y: Year, i: number) => new Date(Date.parse(y.from) + i * 864e5)
export const nice = (d: Date, long = false) => d.toLocaleDateString('en-GB', { day: 'numeric', month: long ? 'long' : 'short', timeZone: 'UTC' })

export function stats(y: Year) {
  const best = y.counts.reduce((b, n, i) => (n > y.counts[b] ? i : b), 0)
  return { total: y.counts.reduce((a, n) => a + n, 0), active: y.counts.filter(Boolean).length, best: y.counts[best], bestDay: nice(dayOf(y, best), true) }
}
