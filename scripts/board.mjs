// Square manga prints for the corkboard and the portrait. Run: node scripts/board.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
function print({ big, line1, line2, bg, ink = '#1b1a17' }) {
  let rays = ''
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; rays += `<path d="M256,256 L${256 + Math.cos(a) * 520},${256 + Math.sin(a) * 520} L${256 + Math.cos(a + 0.04) * 520},${256 + Math.sin(a + 0.04) * 520}Z"/>` }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<defs><pattern id="d" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5" cy="5" r="2" fill="${ink}" opacity=".18"/></pattern></defs>
<rect width="512" height="512" fill="${bg}"/><g fill="${ink}" opacity=".18">${rays}</g><rect width="512" height="512" fill="url(#d)"/>
<circle cx="256" cy="220" r="130" fill="#f4efe4" stroke="${ink}" stroke-width="8"/>
<text x="256" y="${big.length > 3 ? 248 : 268}" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="${big.length > 3 ? 76 : 120}" fill="${ink}">${esc(big)}</text>
<rect x="24" y="384" width="464" height="104" fill="${ink}"/>
<text x="256" y="428" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="36" fill="#f4efe4">${esc(line1)}</text>
<text x="256" y="470" text-anchor="middle" font-family="'Courier New', monospace" font-size="24" fill="#f4efe4">${esc(line2)}</text>
<rect x="8" y="8" width="496" height="496" fill="none" stroke="${ink}" stroke-width="10"/></svg>`
}
mkdirSync('public/board', { recursive: true })
const B = {
  hackathon: { big: '#1', line1: 'TRACEX WINS', line2: 'iDEA Hackathon 2.0', bg: '#e9b949' },
  gff: { big: 'GFF', line1: 'ON STAGE', line2: 'scale AI before FinTech', bg: '#8fb3d9' },
  iphO: { big: 'F=ma', line1: 'PHYSICS NERD', line2: 'IPhO cohort 2020', bg: '#e8a0a0' },
  amazon: { big: '0.5%', line1: 'AMAZON ML', line2: 'rank 334 / 66,800', bg: '#f0c08a' },
  football: { big: '⚽', line1: 'GOOOAL', line2: '*legend status disputed', bg: '#9fd39f' },
  anime: { big: '頑張れ', line1: 'ANIME BREAK', line2: 'one more episode™', bg: '#c9a8e0' },
}
for (const [k, v] of Object.entries(B)) writeFileSync(`public/board/${k}.svg`, print(v))
mkdirSync('public/about', { recursive: true })
writeFileSync('public/about/portrait.svg', print({ big: 'VK', line1: 'VEDANSH KAPOOR', line2: 'AI · DS · physics', bg: '#e0582b' }))
console.log('ok')
