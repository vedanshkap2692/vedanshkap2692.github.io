// Bakes the public contribution calendar so /github works even when the live feed does not.
import { writeFileSync } from 'node:fs'
const r = await fetch('https://github-contributions-api.jogruber.de/v4/vedanshkap2692?y=last')
if (!r.ok) throw new Error('calendar feed said ' + r.status)
const { contributions: c } = await r.json()
if (c.length < 300) throw new Error('calendar feed looks short')
writeFileSync(new URL('../src/ink/calendar.json', import.meta.url), JSON.stringify({ from: c[0].date, counts: c.map((d) => d.count) }) + '\n')
console.log(c.length, 'days,', c.reduce((a, d) => a + d.count, 0), 'contributions')
