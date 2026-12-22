// What each project page says. The long history lives in projects.ts; this is
// the version someone reads standing up.

export interface Work {
  id: string
  title: string
  org: string
  line: string
  /** for the strip on the front page */
  brag: string
  facts: [string, string][]
  /** the one thing to do here */
  gesture: string
  more: string[]
  links: { label: string; href: string }[]
}

export const work: Work[] = [
  {
    id: 'rapidvoice', title: 'RapidVoice', org: 'FarMart', brag: '~7,000 live calls',
    line: 'An AI that phones commodity suppliers, haggles in Hindi and books the deal.',
    facts: [['~7,000', 'production calls'], ['1.07 s', 'to first word (p50)'], ['5×', 'call concurrency']],
    gesture: 'Pick up',
    more: [
      'I started it from an empty repository and own it end to end: the agent, its tools, evals, telephony and deployment.',
      'Live rates come from tool lookups at call time instead of the prompt. That halved the prompt, and in a 4,142-call production A/B engaged calls rose from 22.5% to 28.5% (p = 0.005).',
      'I raced four real-time voice stacks (Gemini Live, OpenAI, ElevenLabs, Sarvam) on latency and grounding, then rewrote the telephony transport for 5× concurrency.',
      'A second agent on the same platform calls 100 mandi traders every day for prices.',
    ],
    links: [],
  },
  {
    id: 'rapidingest', title: 'RapidIngest', org: 'FarMart', brag: '97.7% recall',
    line: 'WhatsApp price chaos goes in. Live auctions come out. Bad prices get thrown out on the way.',
    facts: [['97.7%', 'recall, from 66.5%'], ['100%', 'bad rates blocked'], ['1.3¢', 'per message']],
    gesture: 'Send a flood',
    more: [
      'Suppliers send prices as photos, forwards and half-sentences. A tool-using LLM agent reads them; deterministic rules get the final say on anything involving money.',
      'Every line keeps a decision trace, so any price on the board can be explained.',
      'Measured on blind labels. On messages it had never seen: 94.2% recall, 100% of bad rates blocked.',
    ],
    links: [],
  },
  {
    id: 'document-ai', title: 'Document AI', org: 'FarMart', brag: '43 hours → 20 minutes',
    line: 'Buyers email deduction reports in every format known to man. Nobody at FarMart types them in any more.',
    facts: [['₹1 Cr+', 'filed automatically'], ['20 min', 'instead of 43 hours'], ['91%', 'invoice auto-conversion']],
    gesture: 'Hold to devour',
    more: [
      'The pipeline pulls reports out of PDFs, photos, spreadsheets and email bodies, matches each one to its delivery order and submits it for approval.',
      'I also fixed the rule engine behind invoice validation, taking auto-conversion from 73% to 91%, a company high.',
      'A document-reuse index catches the same goods receipt being submitted twice, even when the photo has been re-compressed.',
    ],
    links: [],
  },
  {
    id: 'below-four-bits', title: 'Below Four Bits', org: 'Research, with Vaideeka Agrawal', brag: '148,168 agent steps',
    line: 'How far can you crush a small AI agent before it forgets it has hands? We measured it.',
    facts: [['85', 'configurations'], ['148,168', 'labelled steps'], ['52%', 'calls missed at 2-bit']],
    gesture: 'Crush it',
    more: [
      'We quantized Qwen3 (1.7B to 14B) and Granite-4.0-micro from 8.5 down to 2.7 bits per weight and ran them through multi-turn tool-calling benchmarks.',
      'Small models stop calling tools and answer in prose. Qwen3-4B misses 52% of the calls it needs at Q2_K, against 8.5% at Q8_0. Bigger models keep calling but leave multi-call turns unfinished.',
      'A useful surprise: counting the KV cache, an 8B model at Q3_K_M beats a 4B model at Q8_0 while using less memory.',
      'Submitted to arXiv, December 2026.',
    ],
    links: [],
  },
  {
    id: 'tracex', title: 'TraceX', org: 'iDEA Hackathon 2.0', brag: '1st in India',
    line: 'Money launderers move cash in circles. TraceX draws the circle.',
    facts: [['1st', 'in the country'], ['12', 'build phases shipped'], ['GFF', 'presented on stage']],
    gesture: 'Follow the money',
    more: [
      'An anti-money-laundering investigation platform for Union Bank of India’s national hackathon. Transactions become a graph; detectors look for layering, round trips, structuring and mule rings; XGBoost and Isolation Forest score the rest.',
      'I built the AI layer: an LLM gateway whose claims must cite source data, a gate that keeps customer data from leaving, an investigation copilot and automatic regulatory report drafts.',
      'We presented it to the bank’s leadership and at Global Fintech Fest.',
    ],
    links: [{ label: 'Source', href: 'https://github.com/vedanshkap2692/TraceX_org' }],
  },
  {
    id: 'geostocks', title: 'GEOSTOCKS', org: 'Side project', brag: '0.731 AUC',
    line: 'Something happens in one country. A sector moves in another. This guesses which.',
    facts: [['0.731', 'AUC, semiconductors'], ['67.6%', 'walk-forward accuracy'], ['7 days', 'ahead']],
    gesture: 'Tap the planet',
    more: [
      'World events from GDELT, news sentiment and macro data feed an XGBoost, LightGBM and logistic regression ensemble that ranks market sectors.',
      'Validated walk-forward, because testing on the past you trained on is just nostalgia. Not financial advice.',
    ],
    links: [{ label: 'Source', href: 'https://github.com/vedanshkap2692/GEOSTOCKS' }],
  },
]
