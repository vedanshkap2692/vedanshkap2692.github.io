// One project is one tray of slides in the projector. The tray opens on the
// cover (the project at a glance), then one slide per picture, each with a
// short note, then the results. The details page holds the long version.
// Adding a project is one entry here; put its files in public/projects/<id>/.
// Text in a reader's language is a { en, zh } pair (src/lang.ts); names,
// terms and the metrics stay one string.
// Films are too heavy for the repo: host them on any server or bucket that
// serves video (Cloudflare R2, S3, a CDN) and point src at them. The Troupe
// example's films are served from the original site's bucket at MEDIA. A film
// made in both languages gives src and poster as { en, zh } pairs, and the
// reader's language picks one.

import type { Text } from '../lang'

export const CALL = 'https://d1aejael7vkfec.cloudfront.net/ds/media/2026/12/11/511189c8-684a-49f2-b73d-af3cb5d13f48_rapidvoice-bridge-677a744d-8294-42c4-9750-1f60e0d24bcf-d16ccd30-a97e-467d-88e6-8f453b64b595.mp3'

type Picture = { src: string; alt: string }

export type Project = {
  id: string
  title: string
  /** where it was made: a company, a school, 'Open source' */
  org: string
  period: string
  /** one sentence: what it is */
  pitch: Text
  /** who it was made with, shown under the pitch */
  with?: { name: string; href: string }
  cover: Picture
  slides: (Picture & { title: Text; body: Text })[]
  /** a 60–90 s screen recording, shown as a slide after the cover, with a line on what it follows */
  film?: { src: Text; poster: Text; caption: Text }
  metrics: { value: string; label: string; caveat: string }[]
  results?: Picture
  /** what in the demo is illustrative rather than real */
  disclaimer?: Text
  stack: string[]
  /** the details page: background, what I did, method and trade-offs; results and links follow from the fields above */
  details: { heading: Text; body: Text[] }[]
  /** the project's own public site, when it is live */
  site?: string
  links: { label: Text; href: string }[]
}

export type Slide =
  | { kind: 'cover' }
  | { kind: 'film'; src: Text; poster: Text; caption: Text }
  | { kind: 'picture'; src: string; alt: string; title: Text; body: Text }
  | { kind: 'results' }

export function slidesOf(p: Project): Slide[] {
  return [
    { kind: 'cover' },
    ...(p.film ? [{ kind: 'film' as const, ...p.film }] : []),
    ...p.slides.map((s) => ({ kind: 'picture' as const, ...s })),
    ...(p.metrics.length ? [{ kind: 'results' as const }] : []),
  ]
}

export function contextOf(p: Project) {
  return [p.org, p.period].filter(Boolean).join(' · ')
}

export const projects: Project[] = [
  {
    id: 'rapidvoice',
    title: 'RapidVoice',
    org: 'FarMart',
    period: 'Aug 2026 – now',
    pitch: 'A real-time Hindi/English voice AI agent that phones commodity suppliers, negotiates off a live auction board and books the deal. Built from an empty repository to ~7,000 production calls.',
    cover: { src: '/projects/rapidvoice/01-cover.svg', alt: 'Manga panel: RapidVoice, a phone ringing, about 7,000 production calls' },
    slides: [
      { src: '/projects/rapidvoice/02-ab.svg', alt: 'A/B panel: engaged calls 22.5% to 28.5%', title: 'Rates out of the prompt, into tools', body: 'Every live rate moved from the prompt into tool lookups at call time, halving the prompt (67k → 33.8k chars). A 4,142-call production A/B lifted engaged calls from 22.5% to 28.5% (p = 0.005), and every call moved to the new agent.' },
      { src: '/projects/rapidvoice/03-bench.svg', alt: 'Benchmark panel: 1.07 s p50 first audio', title: 'Four voice stacks, one bake-off', body: 'Benchmarked Gemini Live against OpenAI, ElevenLabs and Sarvam cascades on latency and grounding. Gemini hit 1.07 s p50 to first audio vs 2.15 s, and the results moved engineering to tool-based agents.' },
      { src: '/projects/rapidvoice/04-scale.svg', alt: 'Telephony panel: five times concurrency', title: 'The unglamorous part', body: 'Rewrote the telephony transport (Exotel → Tata Smartflo) for 5× call concurrency, owned the first prod deploy, and launched a second use case: an agent that calls 100 mandi traders every day for prices, with every figure checked against the transcript.' },
    ],
    metrics: [
      { value: '~7,000', label: 'production calls', caveat: 'real supplier calls in production' },
      { value: '+6 pts', label: 'engaged calls in a 4,142-call A/B', caveat: '22.5% → 28.5%, p = 0.005' },
      { value: '1.07 s', label: 'p50 time to first audio', caveat: 'Gemini Live, vs 2.15 s for the next stack' },
      { value: '5×', label: 'call concurrency', caveat: 'after the telephony rewrite' },
    ],
    stack: ['Python', 'Gemini Live', 'WebSockets', 'Tool calling', 'Postgres', 'AWS ECS/Fargate'],
    details: [
      { heading: 'Background', body: ['FarMart trades commodities with thousands of small suppliers who would rather talk than tap an app. RapidVoice is the agent that does the talking: it calls, reads the live auction board, negotiates in Hindi or English and books the deal into the backend.'] },
      { heading: 'What I did', body: ['Originated it (first commit, first prod deploy) and own it end to end: architecture, prompts and tools, evaluation, telephony, deployment and the on-call fixes.', 'Root-caused a live hallucination where the agent invented a deal: a timezone bug made expired auctions look live for 5.5 hours a night, the board was empty, and the prompt\'s own "don\'t say X" examples were the only place X appeared. Fixed all three.', 'Caught a tenfold unit risk: spoken quintal vs ton was being transcribed as a bare number. The model now reports the unit it heard, mapped to the backend\'s enum, and unknown stays null instead of a wrong default.'] },
      { heading: 'Method and trade-offs', body: ['Tools over prompt-stuffing: live data is fetched when needed, so the prompt stays small and the agent can\'t quote a stale rate.', 'Every fix ships with a test that fails on the old code first. The suite crossed 650 tests before the first prod deploy.'] },
    ],
    links: [{ label: 'Listen to a real production call', href: CALL }],
  },
  {
    id: 'rapidingest',
    title: 'RapidIngest v2',
    org: 'FarMart',
    period: '2026',
    pitch: 'An agentic pipeline that turns messy WhatsApp price cards into live auctions: a tool-using LLM agent fenced in by deterministic rule enforcers, with a decision trace for every line.',
    cover: { src: '/projects/rapidingest/01-cover.svg', alt: 'Manga panel: RapidIngest v2, 97.7% recall' },
    slides: [
      { src: '/projects/rapidingest/02-evals.svg', alt: 'Evals panel: recall 66.5% to 97.7%, bad-rate blocking 100%', title: 'Evals or it didn\'t happen', body: 'On blind labels, recall went from 66.5% to 97.7% and bad-rate blocking from 60.2% to 100% (94.2% / 100% on unseen messages), at about 1.3 cents a message. Slack alerts and a daily summary keep the agent observable.' },
    ],
    metrics: [
      { value: '97.7%', label: 'recall on blind labels', caveat: 'up from 66.5%' },
      { value: '100%', label: 'bad rates blocked', caveat: 'up from 60.2%' },
      { value: '~1.3¢', label: 'per message', caveat: 'LLM cost' },
    ],
    stack: ['Python', 'LLM agents', 'Tool calling', 'Rule engines', 'Postgres', 'Slack'],
    details: [
      { heading: 'Background', body: ['Suppliers send prices as WhatsApp photos and free text. Version 1 parsed them and let bad rates slip into live auctions.'] },
      { heading: 'What I did', body: ['Designed and built v2: the LLM proposes, deterministic enforcers dispose. Every line carries a decision trace, so a wrong price can be explained, not just reverted.'] },
      { heading: 'Method and trade-offs', body: ['Hard rules where money is involved, the model where language is involved. Slower to write than one big prompt; far cheaper than a wrong price on a live auction.'] },
    ],
    links: [],
  },
  {
    id: 'document-ai',
    title: 'Document AI',
    org: 'FarMart',
    period: '2026',
    pitch: 'LLM pipelines that read buyer deduction reports and invoices from PDFs, images, spreadsheets and email bodies, and file them without a human copy-pasting anything.',
    cover: { src: '/projects/docai/01-cover.svg', alt: 'Manga panel: paperwork deleted, 43 hours to 20 minutes' },
    slides: [
      { src: '/projects/docai/02-invoice.svg', alt: 'Invoice panel: auto-conversion 73% to 91%', title: 'A company high, by fixing rules', body: 'Fixed the invoice-validation rule engine behind an LLM document pipeline and lifted auto-conversion from 73% to 91%, the highest the company has seen.' },
    ],
    metrics: [
      { value: '₹1 Cr+', label: 'deductions filed automatically', caveat: '~20 minutes vs 43 hours by hand' },
      { value: '91%', label: 'invoice auto-conversion', caveat: 'up from 73%' },
    ],
    stack: ['Python', 'Multimodal LLMs', 'Email ingestion', 'Rule engines'],
    details: [
      { heading: 'What I did', body: ['Built the email-to-workflow pipeline: extract the deduction report from whatever format the buyer felt like sending, match it to its delivery order and auto-submit it for approval and credit-note creation.', 'Also built a content-keyed document-reuse index in the fraud service that stops the same goods-receipt photo from being reused across orders, re-compressed or not.'] },
    ],
    links: [],
  },
  {
    id: 'below-four-bits',
    title: 'Below Four Bits',
    org: 'Research',
    period: 'Dec 2026',
    with: { name: 'Vaideeka Agrawal', href: 'https://github.com/VaideekaAgrawal' },
    pitch: 'A paper on what aggressive quantization does to small tool-calling LLM agents: they stop calling tools, break the call format, or leave multi-call turns half done. Submitted to arXiv.',
    cover: { src: '/projects/below-four-bits/01-cover.svg', alt: 'Manga panel: Below Four Bits, Q2' },
    slides: [
      { src: '/projects/below-four-bits/02-scale.svg', alt: 'Study panel: 85 configurations, 52% missed calls at Q2_K', title: 'Crush, then count', body: 'Qwen3 1.7B–14B and Granite-4.0-micro, quantized from 8.5 down to 2.7 bits per weight, on BFCL v4 multi-turn: 85 configurations, 58,215 turns, 148,168 labelled steps. Qwen3-4B misses 52% of needed calls at Q2_K vs 8.5% at Q8_0. Try a toy version in the Lab.' },
    ],
    metrics: [
      { value: '85', label: 'quantization configs', caveat: 'GGUF, llama.cpp, 8.5 → 2.7 bpw' },
      { value: '148k', label: 'labelled agent steps', caveat: 'BFCL v4 multi-turn' },
    ],
    stack: ['llama.cpp', 'GGUF', 'Qwen3', 'Granite', 'BFCL', 'Python'],
    details: [
      { heading: 'Findings', body: ['Small models answer in prose instead of calling the tool as bits drop; the call-token probability collapses. Qwen3-1.7B at Q2_K: 59% of missed turns are broken format. Bigger models keep calling but leave multi-call turns incomplete. Counting the KV cache, Qwen3-8B at Q3_K_M beats Qwen3-4B at Q8_0 on less memory.'] },
    ],
    links: [{ label: 'Play with quantization in the Lab', href: '/lab' }],
  },
  {
    id: 'tracex',
    title: 'TraceX',
    org: 'iDEA Hackathon 2.0 · 1st nationally',
    period: '2026',
    pitch: 'An AI-powered anti-money-laundering investigation platform that traces fund flows with graph analytics and ML, and keeps the LLM on a short, grounded leash. Won 1st place nationally; presented at Global Fintech Fest.',
    cover: { src: '/projects/tracex/01-cover.svg', alt: 'Manga panel: TraceX, first place' },
    slides: [
      { src: '/projects/tracex/02-graph.svg', alt: 'Graph panel: money laundering patterns', title: 'Follow the money', body: 'Transactions become a directed multigraph. Detectors catch layering, round-trip cycles, structuring and mule fan-in rings; Isolation Forest and XGBoost score what the rules miss.' },
      { src: '/projects/tracex/03-guard.svg', alt: 'Guardrail panel: PII egress gate', title: 'AI that behaves in a bank', body: 'I built the AI substrate: an LLM gateway with a tool catalog, grounding contracts that tie every claim to source data, a PII egress gate, a rule-bounded recommendation engine, an investigation copilot and automated STR/SAR report drafting.' },
    ],
    metrics: [
      { value: '#1', label: 'nationally, iDEA Hackathon 2.0', caveat: 'Union Bank of India' },
      { value: '12', label: 'shipped build phases', caveat: 'team of 4' },
    ],
    stack: ['Python', 'networkx', 'XGBoost', 'Isolation Forest', 'LLM gateway', 'FastAPI'],
    details: [
      { heading: 'After the win', body: ['Presented TraceX to Union Bank of India leadership and at Global Fintech Fest. The pitch: you cannot hire 10,000 AML investigators, but you can give the ones you have very good agents.'] },
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/vedanshkap2692/TraceX_org' }],
  },
  {
    id: 'geostocks',
    title: 'GEOSTOCKS',
    org: 'Side project',
    period: '2026',
    pitch: 'Predicts sector-level stock moves from geopolitical events (GDELT), news sentiment and macro indicators, with LLM explanations on a Next.js dashboard.',
    cover: { src: '/projects/geostocks/01-cover.svg', alt: 'Manga panel: GEOSTOCKS' },
    slides: [
      { src: '/projects/geostocks/02-results.svg', alt: 'Results panel: AUC 0.731', title: 'Walk-forward, not wishful', body: 'Semiconductors at a 7-day horizon: 67.6% walk-forward CV accuracy, validation AUC 0.731. XGBoost, LightGBM and logistic regression rank the sectors. Not financial advice, obviously.' },
    ],
    metrics: [{ value: '0.731', label: 'validation AUC', caveat: 'semiconductors, 7-day horizon' }],
    stack: ['Python', 'XGBoost', 'LightGBM', 'GDELT', 'Next.js'],
    details: [{ heading: 'What I did', body: ['Built the data pipeline (GDELT events, financial news, market data), the ensemble, walk-forward validation and the dashboard.'] }],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/vedanshkap2692/GEOSTOCKS' }],
  },
]
