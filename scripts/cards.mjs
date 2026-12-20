// Generates manga-panel SVG cards for the project trays (public/projects/<id>/*.svg).
// Run: node scripts/cards.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function speedLines(cx, cy, n, seed) {
  let out = '', r = seed
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.05
    const r0 = 330 + rnd() * 160, r1 = 1300
    const w = 2 + rnd() * 9
    const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0
    const xa = cx + Math.cos(a - w / 900) * r1, ya = cy + Math.sin(a - w / 900) * r1
    const xb = cx + Math.cos(a + w / 900) * r1, yb = cy + Math.sin(a + w / 900) * r1
    out += `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} L${xa.toFixed(1)},${ya.toFixed(1)} L${xb.toFixed(1)},${yb.toFixed(1)}Z"/>`
  }
  return out
}
function card({ kicker, title, lines = [], accent = '#e0582b', big, sfx, seed = 7 }) {
  const t = title.split('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
<defs>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="7" cy="7" r="2.6" fill="#1b1a17" opacity=".16"/></pattern>
<pattern id="dots2" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="11" cy="11" r="6" fill="${accent}" opacity=".9"/></pattern>
</defs>
<rect width="1600" height="1000" fill="#f4efe4"/>
<rect width="1600" height="1000" fill="url(#dots)"/>
<g fill="#1b1a17" opacity=".85">${speedLines(1180, 470, 120, seed)}</g>
<circle cx="1180" cy="470" r="300" fill="#f4efe4"/>
<rect x="60" y="60" width="760" height="880" fill="#f4efe4"/><rect x="60" y="60" width="760" height="880" fill="url(#dots)"/><line x1="820" y1="60" x2="820" y2="940" stroke="#1b1a17" stroke-width="10"/>
<circle cx="1180" cy="470" r="300" fill="url(#dots2)" opacity=".35"/>
<circle cx="1180" cy="470" r="300" fill="none" stroke="#1b1a17" stroke-width="10"/>
${big ? `<text x="1180" y="${470 + 60}" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="${big.length > 5 ? 120 : 170}" fill="#1b1a17">${esc(big)}</text>` : ''}
<rect x="40" y="40" width="1520" height="920" fill="none" stroke="#1b1a17" stroke-width="14"/>
<rect x="80" y="110" width="${Math.min(760, 40 + kicker.length * 22)}" height="64" fill="#1b1a17"/>
<text x="104" y="155" font-family="'Courier New', monospace" font-weight="700" font-size="34" fill="#f4efe4" letter-spacing="2">${esc(kicker.toUpperCase())}</text>
${t.map((l, i) => `<text x="80" y="${290 + i * 108}" font-family="Impact, 'Arial Black', sans-serif" font-size="${t.some((l) => l.length > 12) ? 84 : 104}" fill="#1b1a17">${esc(l)}</text>`).join('\n')}
<rect x="80" y="${300 + (t.length - 1) * 108 + 24}" width="220" height="14" fill="${accent}"/>
${lines.map((l, i) => `<text x="80" y="${430 + (t.length - 1) * 108 + i * 58}" font-family="Georgia, serif" font-size="34" fill="#1b1a17">${esc(l)}</text>`).join('\n')}
${sfx ? `<g transform="translate(1380 860) rotate(-8)"><text text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="92" fill="${accent}" stroke="#1b1a17" stroke-width="5" paint-order="stroke">${esc(sfx)}</text></g>` : ''}
</svg>`
}

const P = {
  rapidvoice: [
    ['01-cover', { kicker: 'FarMart · voice AI', title: 'RapidVoice', big: '☎', lines: ['A Hindi/English voice agent that', 'calls suppliers and books real deals.', '~7,000 production calls.'], sfx: 'RING!', seed: 3 }],
    ['02-ab', { kicker: 'the experiment', title: 'Rates out of\nthe prompt', big: 'A/B', lines: ['4,142-call production A/B.', 'Engaged calls 22.5% → 28.5% (p=0.005).'], sfx: 'p<.01', seed: 5 }],
    ['03-bench', { kicker: 'the benchmark', title: 'Four voice\nstacks, one winner', big: '1.07s', lines: ['Gemini Live vs OpenAI, ElevenLabs, Sarvam.', 'p50 first audio 1.07s vs 2.15s.'], sfx: 'FAST', seed: 9 }],
    ['04-scale', { kicker: 'the plumbing', title: 'Telephony\nrewrite', big: '5×', lines: ['Exotel → Tata Smartflo transport rewrite.', 'Five times the call concurrency.'], sfx: 'BRRR', seed: 11 }],
  ],
  rapidingest: [
    ['01-cover', { kicker: 'FarMart · agentic LLM', title: 'RapidIngest v2', big: '97.7%', lines: ['WhatsApp price cards → live auctions,', 'via a tool-using agent + rule enforcers.'], sfx: 'PARSED', seed: 13 }],
    ['02-evals', { kicker: 'blind-label evals', title: 'Recall\n66.5% → 97.7%', big: '100%', lines: ['Bad-rate blocking 60.2% → 100%.', '~1.3 cents per message.'], sfx: 'BLOCKED', seed: 17 }],
  ],
  docai: [
    ['01-cover', { kicker: 'FarMart · document AI', title: 'Paperwork,\ndeleted', big: '43h→20m', lines: ['Email → PDF/image/sheet extraction →', 'auto-submitted deduction reports.'], sfx: 'STAMP', seed: 19 }],
    ['02-invoice', { kicker: 'invoice validation', title: 'Auto-conversion\n73% → 91%', big: '91%', lines: ['Fixed the rule engine of an LLM', 'document pipeline. A company high.'], sfx: 'NEW HIGH', seed: 23 }],
  ],
  tracex: [
    ['01-cover', { kicker: '1st place · national', title: 'TraceX', big: '🏆', lines: ['AI-powered anti-money-laundering', 'investigation platform. iDEA Hackathon 2.0.'], sfx: 'GOTCHA', accent: '#c0392b', seed: 29 }],
    ['02-graph', { kicker: 'follow the money', title: 'Graphs +\nXGBoost', big: '₹→?', lines: ['Transactions as a directed multigraph:', 'layering, round-trips, mule fan-in rings.'], sfx: 'SUS', accent: '#c0392b', seed: 31 }],
    ['03-guard', { kicker: 'AI that behaves', title: 'Grounded,\nguarded', big: 'PII', lines: ['LLM gateway with grounding contracts,', 'a PII egress gate and STR/SAR drafting.'], sfx: 'DENIED', accent: '#c0392b', seed: 37 }],
  ],
  'below-four-bits': [
    ['01-cover', { kicker: 'research · arXiv submitted', title: 'Below\nFour Bits', big: 'Q2', lines: ['Small tool-calling agents stop calling,', 'break format, or leave turns incomplete.'], sfx: 'CRUNCH', accent: '#2b6fe0', seed: 41 }],
    ['02-scale', { kicker: 'the study', title: '85 configs,\n148k steps', big: '52%', lines: ['Qwen3-4B misses 52% of needed calls', 'at Q2_K vs 8.5% at Q8_0.'], sfx: 'OOPS', accent: '#2b6fe0', seed: 43 }],
  ],
  geostocks: [
    ['01-cover', { kicker: 'side project · ML', title: 'GEOSTOCKS', big: '📈', lines: ['Geopolitics + news sentiment + macro', '→ sector-level stock signals.'], sfx: 'BULLISH?', accent: '#2a9d5c', seed: 47 }],
    ['02-results', { kicker: 'walk-forward', title: 'AUC 0.731', big: '67.6%', lines: ['Semiconductors, 7-day horizon,', 'walk-forward CV accuracy.'], sfx: 'NFA', accent: '#2a9d5c', seed: 53 }],
  ],
}
for (const [id, cards] of Object.entries(P)) {
  mkdirSync(`public/projects/${id}`, { recursive: true })
  for (const [name, c] of cards) writeFileSync(`public/projects/${id}/${name}.svg`, card(c))
}
console.log('ok')
