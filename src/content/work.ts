// What each project page says. Every line is written for someone who has never
// heard of Vedansh, FarMart or the jargon: say what the thing does first.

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
  /** what the 35-second tour says while this scene plays */
  tour: [string, string]
  how: { problem: string; built: string[]; result: string; stack: string }
  links: { label: string; href: string }[]
}

export const work: Work[] = [
  {
    id: 'rapidvoice', title: 'RapidVoice', org: 'Built at FarMart', brag: 'An AI that makes phone calls. ~7,000 so far.',
    line: 'An AI that phones farm-produce suppliers, haggles over the price in Hindi, and books the deal.',
    facts: [['~7,000', 'real phone calls made'], ['1.07 s', 'before it starts talking'], ['5×', 'more calls at once']],
    gesture: 'Pick up',
    tour: ['This AI phones suppliers and haggles in Hindi.', '~7,000 real calls so far'],
    how: {
      problem: 'FarMart buys from thousands of small suppliers who would rather talk than tap an app. No team can phone all of them every day.',
      built: [
        'The whole thing, from an empty repository: the voice agent, its tools, its tests, the phone line and the deployment.',
        'It looks up live prices while it talks, instead of memorising them. That halved its instructions and made it better on the phone.',
        'I raced four voice AI systems against each other (Gemini Live, OpenAI, ElevenLabs, Sarvam) and picked the fastest.',
      ],
      result: 'In a test across 4,142 real calls, the share of people who stayed to talk rose from 22.5% to 28.5%. A second agent now calls 100 market traders every day for prices.',
      stack: 'Python, Gemini Live, WebSockets, Postgres, AWS',
    },
    links: [],
  },
  {
    id: 'rapidingest', title: 'RapidIngest', org: 'Built at FarMart', brag: 'Turns messy WhatsApp prices into live auctions.',
    line: 'Suppliers send prices on WhatsApp as photos, forwards and half-sentences. This reads them and puts them up for auction.',
    facts: [['97.7%', 'of prices caught, up from 66.5%'], ['100%', 'of bad prices blocked'], ['1.3¢', 'to read a message']],
    gesture: 'Send a flood',
    tour: ['This AI reads messy WhatsApp prices.', '97.7% caught. 100% of bad ones blocked.'],
    how: {
      problem: 'A supplier’s price might be a blurry photo or three words. Miss it and you lose the trade. Misread it and a wrong price goes live.',
      built: [
        'An AI agent that reads each message and proposes prices.',
        'Strict rules that check every price before it goes live. The AI handles the language; the rules guard the money.',
        'A record of every decision, so anyone can see why a price is on the board.',
      ],
      result: 'It catches 97.7% of prices, up from 66.5%, and blocks 100% of bad ones. On messages it had never seen: 94.2% and 100%.',
      stack: 'Python, LLM agents, tool calling, rule engines, Postgres',
    },
    links: [],
  },
  {
    id: 'document-ai', title: 'Document AI', org: 'Built at FarMart', brag: '43 hours of paperwork, done in 20 minutes.',
    line: 'Buyers email reports in every format known to man. This reads them and files them, so nobody has to type them in.',
    facts: [['20 min', 'for 43 hours of typing'], ['₹1 Cr+', 'of claims filed by itself'], ['91%', 'of invoices processed automatically']],
    gesture: 'Hold to devour',
    tour: ['This one eats paperwork.', '43 hours of typing, done in 20 minutes'],
    how: {
      problem: 'When a delivery falls short, the buyer deducts money and emails a report: a PDF, a photo, a spreadsheet, sometimes just a paragraph. Someone had to retype each one.',
      built: [
        'A pipeline that reads the report in any format, finds the delivery it belongs to and submits it for approval.',
        'Better checking rules for invoices, which took automatic processing from 73% to 91%, a company record.',
        'A check that spots the same receipt photo being used twice, even after it has been re-saved.',
      ],
      result: 'More than ₹1 crore (10 million rupees) of claims filed automatically, in about 20 minutes instead of 43 hours.',
      stack: 'Python, multimodal LLMs, email ingestion, rule engines',
    },
    links: [],
  },
  {
    id: 'below-four-bits', title: 'Below Four Bits', org: 'Research paper, with Vaideeka Agrawal', brag: 'Research: how small can you crush an AI?',
    line: 'Shrinking an AI makes it cheap enough to run on a laptop. We measured the exact point where it stops being useful.',
    facts: [['85', 'shrunken setups tested'], ['148,168', 'AI decisions checked'], ['52%', 'of actions skipped at 2 bits']],
    gesture: 'Crush it',
    tour: ['Then I crushed an AI to see when it breaks.', '148,168 decisions checked, one paper'],
    how: {
      problem: 'An AI model is a huge pile of numbers. Store each one with fewer bits and the model gets smaller and cheaper, but at some point it forgets how to act.',
      built: [
        'We shrank five open AI models (Qwen3 and Granite) in steps, from 8.5 bits per number down to 2.7.',
        'We made each one do multi-step tasks that need tools, such as looking something up, and labelled every step.',
      ],
      result: 'Small models stop acting and just chat: one skipped 52% of the actions it needed, against 8.5% before crushing. And a bigger model crushed hard beats a smaller one left alone, on less memory. Submitted to arXiv, December 2026.',
      stack: 'llama.cpp, GGUF, Qwen3, Granite, BFCL, Python',
    },
    links: [],
  },
  {
    id: 'tracex', title: 'TraceX', org: 'Won iDEA Hackathon 2.0, run by Union Bank of India', brag: 'Catches money launderers. 1st in India.',
    line: 'Money launderers move cash in circles to hide it. TraceX finds the circle and explains it to the bank.',
    facts: [['1st', 'place in all of India'], ['5', 'laundering tricks it spots'], ['GFF', 'shown at Global Fintech Fest']],
    gesture: 'Follow the money',
    tour: ['This one hunts money launderers.', '1st place in all of India'],
    how: {
      problem: 'Dirty money hops between dozens of accounts until nobody can follow it. Bank investigators check those hops by hand.',
      built: [
        'Our team of four turned transactions into a map, with detectors for the classic tricks: layering, round trips, splitting, sleeping accounts and mule rings.',
        'I built the AI layer: an assistant for investigators that must cite its evidence, a gate that stops customer data leaking out, and automatic drafts of the reports a bank files with regulators.',
      ],
      result: 'First place nationally. We presented it to Union Bank of India’s leadership and at Global Fintech Fest.',
      stack: 'Python, graph analytics, XGBoost, Isolation Forest, FastAPI',
    },
    links: [{ label: 'See the code', href: 'https://github.com/vedanshkap2692/TraceX_org' }],
  },
  {
    id: 'geostocks', title: 'GEOSTOCKS', org: 'Side project', brag: 'World news in, market forecast out.',
    line: 'Something happens in one country and a market moves in another. This reads world news and predicts which one.',
    facts: [['67.6%', 'of forecasts right on unseen data'], ['7 days', 'ahead of time'], ['0.731', 'AUC score (a coin flip is 0.5)']],
    gesture: 'Tap the planet',
    tour: ['This one reads the news and predicts markets.', '7 days ahead, 67.6% right'],
    how: {
      problem: 'A port closes in one country and chip stocks fall in another. The link is real, but it is buried in thousands of news stories a day.',
      built: [
        'A pipeline that collects world events, news mood and economic data.',
        'Three prediction models that vote on which parts of the market will rise or fall.',
      ],
      result: 'For semiconductor stocks, one week ahead: 67.6% right, always tested on dates after the ones it learned from. Not financial advice.',
      stack: 'Python, XGBoost, LightGBM, GDELT, Next.js',
    },
    links: [{ label: 'See the code', href: 'https://github.com/vedanshkap2692/GEOSTOCKS' }],
  },
]
