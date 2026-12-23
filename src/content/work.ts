// What each project page says. Titles are the standard industry term for the
// thing, so anyone hiring for it recognises it at once. The case study under
// each one is detailed, but every sentence must make sense to a stranger.
// Internal names (RapidVoice, RapidIngest) only appear as `aka`.

import type { Icon } from '../ink/worlds/icons'

export interface Story {
  /** built out of cubes: the size of the problem */
  word: string
  scale: string
  problem: string[]
  /** the system, in order; each is one stop of the camera */
  system: string
  stages: { name: string; icon: Icon; text: string }[]
  hard: { title: string; text: string }[]
  /** v is the height, 0..1 */
  bars: { label: string; show: string; v: number; hot?: boolean }[]
  /** when there is nothing to chart, spell this instead */
  prize?: string
  outcome: string
  results: [string, string][]
  role: string
  stack: string
}
export interface Work {
  id: string
  title: string
  /** for the front page and the buttons */
  short: string
  org: string
  aka?: string
  line: string
  brag: string
  facts: [string, string][]
  /** the one thing to do here */
  gesture: string
  /** what the 35-second tour says while this scene plays */
  tour: [string, string]
  spot: string
  story: Story
  links: { label: string; href: string }[]
}

export const work: Work[] = [
  {
    id: 'rapidvoice', title: 'Voice-to-Voice Telephony Agent', short: 'Voice-to-Voice Telephony Agent', org: 'Real-time voice AI, in production at FarMart', aka: 'RapidVoice', spot: '#ffe100',
    brag: '~7,000 live phone calls',
    line: 'An AI agent that phones farm-produce suppliers, talks to them in Hindi or English, negotiates using live prices and books the deal.',
    facts: [['~7,000', 'live phone calls'], ['1.07 s', 'to first spoken word'], ['+27%', 'more real conversations']],
    gesture: 'Pick up',
    tour: ['A voice-to-voice agent that negotiates by phone.', '~7,000 live calls, in Hindi and English'],
    story: {
      word: '7,000',
      scale: 'live calls to more than 2,400 suppliers',
      problem: [
        'FarMart buys farm produce from thousands of small suppliers across India. They do business by phone, in Hindi, and they rarely open an app.',
        'Prices change through the day, so an offer is only useful if someone calls about it now. No human team can phone everyone, every day, with the right number.',
      ],
      system: 'Speech goes in and speech comes out. In between, the agent has to find the right price, follow the rules and write down exactly what was agreed.',
      stages: [
        { name: 'Who to call', icon: 'bell', text: 'A supplier checks a price or asks for a callback, and that event starts a call. A machine learning model I trained on 3,870 past calls decides who is worth calling again, so nobody gets spammed.' },
        { name: 'Phone line', icon: 'phone', text: 'I rebuilt the telephony layer on a new provider. The service went from one call at a time to five at once, with no extra delay when someone picks up.' },
        { name: 'Voice model', icon: 'wave', text: 'Audio streams both ways over WebSockets to Gemini Live, a speech-to-speech model. It starts speaking in about a second, copes with interruptions, and follows mixed Hindi and English.' },
        { name: 'Live tools', icon: 'db', text: 'The agent carries no prices in its instructions. When a supplier asks, it looks the price up in the live auction, mid-sentence. This one change halved its instructions and made it a better talker.' },
        { name: 'Booking gate', icon: 'shield', text: 'The AI can talk freely, but it cannot book freely. Code refuses any deal that was never quoted or is below the minimum size, whatever the model says.' },
        { name: 'Call auditor', icon: 'chart', text: 'Every finished call is checked automatically: prices spoken against prices looked up, deals claimed against deals recorded, delays, and who hung up. The team gets a scoreboard every day.' },
      ],
      hard: [
        { title: 'Choosing the voice', text: 'I built and compared four voice systems: Gemini Live, OpenAI, ElevenLabs and Sarvam. Gemini Live spoke first in 1.07 seconds. The next best took 2.15, and on a phone call that gap feels like a dropped line.' },
        { title: 'Rules in code, not in prompts', text: 'Asking a model nicely to behave is not a safety system. Every rule that touches money is enforced by code the model cannot talk its way around.' },
        { title: 'Proving it works', text: 'I ran the old and new designs side by side on 4,142 real calls before switching everyone over. The gain was statistically solid (p = 0.005). More than 1,500 automated tests guard every release.' },
      ],
      bars: [{ label: 'Before', show: '22.5%', v: 0.225 / 0.32 }, { label: 'My redesign', show: '28.5%', v: 0.285 / 0.32, hot: true }],
      outcome: 'Calls that became a real conversation, across 4,142 live calls',
      results: [['1,000+', 'real conversations held by the AI'], ['120', 'deals booked by phone'], ['100 a day', 'market traders now called by a second agent built on the same platform, to collect crop prices']],
      role: 'I started this from an empty repository and lead it: voice agent, telephony, tools, tests, deployment and experiments. Other engineers now build their own agents on it.',
      stack: 'Python, Gemini Live, WebSockets, Tata Smartflo telephony, Postgres, gradient boosting, AWS ECS',
    },
    links: [],
  },
  {
    id: 'rapidingest', title: 'Event-Based Pricing Pipeline', short: 'Event-Based Pricing Pipeline', org: 'LLM agent and data pipeline, in production at FarMart', aka: 'RapidIngest', spot: '#00e07a',
    brag: '97.7% of prices caught',
    line: 'Every WhatsApp message from a buyer is an event. An AI agent reads it, strict rules check it, and minutes later the price is live in an auction.',
    facts: [['97.7%', 'of prices caught, up from 66.5%'], ['100%', 'of bad prices blocked in testing'], ['< 3 min', 'typical time from message to live']],
    gesture: 'Send a flood',
    tour: ['An event-based pipeline that prices a whole market.', '97.7% of prices caught, up from 66.5%'],
    story: {
      word: '3,155',
      scale: 'messages read in two weeks, up to 115 in an hour',
      problem: [
        'Factories and mills announce what they will pay for grain in WhatsApp groups. A price can be a photo of a price card, a forwarded message or half a sentence.',
        'Those prices become live auctions that thousands of suppliers trade on. Miss one and the trade is lost. Misread one and FarMart is quoting the wrong price to a whole market.',
      ],
      system: 'Each message moves through five steps. The AI does the reading and reasoning. Ordinary, testable code makes every decision about money.',
      stages: [
        { name: 'Intake', icon: 'chat', text: 'Messages arrive as events. The pipeline spots reposts and duplicates, joins bursts that belong together, and works out who in the chat is speaking for the buyer.' },
        { name: 'Reader', icon: 'eye', text: 'Text and photos are turned into structured prices. Images are read a second time, independently, to catch mistakes.' },
        { name: 'AI agent', icon: 'chip', text: 'A tool-using LLM agent works out the buyer, crop, place, quality and payment terms. It looks facts up among 2,799 buyers and 35,000 postcodes instead of guessing.' },
        { name: 'Rule checks', icon: 'shield', text: 'Fixed rules then check margins, addresses, quality grades and price ranges. A price that fails any of them is held, with the reason written down.' },
        { name: 'Live auction', icon: 'tag', text: 'Approved prices go live in the app, once and only once, even if a step is retried. If the buyer posts a new price, the old one is replaced.' },
      ],
      hard: [
        { title: 'Splitting language from money', text: 'The old system asked one AI to do everything. I split the job: the AI understands the message, and rules decide what may go live. Financial rule violations in testing fell from 41 to 0.' },
        { title: 'Finding the best design cheaply', text: 'I ran 260 experiments to choose the design and spent about $25 in total. The finished pipeline costs about 1.3 US cents a message.' },
        { title: 'Every price can be explained', text: 'Each decision leaves a full trail. When a price is held, the operations team is told why, and can teach the system the answer without waiting for a release.' },
      ],
      bars: [
        { label: 'Caught, before', show: '66.5%', v: 0.665 }, { label: 'Caught, now', show: '97.7%', v: 0.977, hot: true },
        { label: 'Bad blocked, before', show: '60.2%', v: 0.602 }, { label: 'Bad blocked, now', show: '100%', v: 1, hot: true },
      ],
      outcome: 'Old system against mine, on 150 hand-checked messages',
      results: [['94.2%', 'of prices caught on messages it had never seen, with every bad one still blocked'], ['41 to 0', 'financial rule violations in testing'], ['570+', 'automated tests, run against a real database']],
      role: 'I investigated where the old system was losing prices, then designed and built this version end to end: architecture, AI agent, rules, evaluation and launch.',
      stack: 'Python, LLM tool calling, multimodal extraction, Node.js, Postgres, MongoDB',
    },
    links: [],
  },
  {
    id: 'document-ai', title: 'Million-Scale Document Extraction', short: 'Million-Scale Document Extraction', org: 'Document AI and fraud checks, in production at FarMart', spot: '#00c8ff',
    brag: '43 hours cut to 20 minutes',
    line: 'Reads claims, invoices and delivery receipts in any format, matches each to the right delivery, catches reused documents and files the result.',
    facts: [['1M+', 'document records indexed'], ['20 min', 'to file a claim, was 43 hours'], ['91%', 'of invoices fully automatic']],
    gesture: 'Hold to devour',
    tour: ['Document extraction at million scale.', 'Claims filed in 20 minutes, down from 43 hours'],
    story: {
      word: '1M+',
      scale: 'document records indexed and searchable',
      problem: [
        'Every delivery leaves a paper trail: invoices, weighbridge slips, goods receipts, and claims when something arrives short or damaged. Every buyer has their own format, and some send a photo of a printout.',
        'People had to open, read, retype and match all of it. A single claim took 43 hours to get filed, and one receipt could quietly be used twice.',
      ],
      system: 'One path for every document, whatever it looks like. By the end it is structured data, attached to the right delivery, and checked for fraud.',
      stages: [
        { name: 'Inbox', icon: 'mail', text: 'Documents arrive by email and from the app: PDFs, photos, spreadsheets, or simply the text of a message. New ones are picked up every hour and retried until they can be filed.' },
        { name: 'Extraction', icon: 'doc', text: 'A multimodal LLM reads the page the way a person would and returns clean fields: quantities, weights, quality results, deductions and amounts.' },
        { name: 'Matching', icon: 'graph', text: 'Each document is tied to its delivery by order, invoice or vehicle number, even when the number was misread. If a document belongs to another buyer, it is refused.' },
        { name: 'Validation', icon: 'shield', text: 'Rules compare weights, units and amounts across documents. I found the bottleneck in the invoice rules and fixed it, which gave the highest automation rate the company has had.' },
        { name: 'Fraud check', icon: 'db', text: 'Each receipt is compared with over a million past uses. It catches a reused document even after the photo has been compressed or saved again, and names the delivery that already used it.' },
        { name: 'Auto-file', icon: 'check', text: 'The claim is submitted for approval by itself, with the form already filled in and the original document attached.' },
      ],
      hard: [
        { title: 'No two documents alike', text: 'Templates break the moment a buyer changes a layout. This has none. It reads for meaning, so a new layout does not need a new template.' },
        { title: 'The same photo, twice', text: 'A re-saved photo is a different file with the same content. I built an index keyed on what the document shows, not on the file, and loaded over a million past uses with zero failures.' },
        { title: 'A stalled project, shipped', text: 'The reuse check had been stuck between teams. I took it over and shipped it in a week across five code repositories, including the database changes.' },
      ],
      bars: [
        { label: 'Claim, by hand', show: '43 h', v: 1 }, { label: 'Claim, now', show: '20 min', v: 0.33 / 43, hot: true },
        { label: 'Auto invoices, before', show: '73%', v: 0.73 }, { label: 'Auto invoices, now', show: '91%', v: 0.91, hot: true },
      ],
      outcome: 'Time to file a claim, and invoices processed with no human',
      results: [['₹1 crore+', 'of claims (over 10 million rupees) filed automatically'], ['97%', 'of claims filed within an hour'], ['0', 'failures while indexing over a million past document uses']],
      role: 'I own the document systems: extraction, matching, validation rules and the fraud index.',
      stack: 'Python, multimodal LLMs (Gemini), fuzzy matching, Celery, Postgres, MongoDB',
    },
    links: [],
  },
  {
    id: 'below-four-bits', title: 'LLM Quantization Research', short: 'LLM Quantization Research', org: 'Research paper, with Vaideeka Agrawal', aka: 'Below Four Bits', spot: '#6f7bff',
    brag: '148,168 AI steps analysed',
    line: 'How far can you shrink an AI agent before it stops working? We measured it.',
    facts: [['85', 'configurations tested'], ['148,168', 'agent steps labelled'], ['52%', 'of needed actions skipped at 2 bits']],
    gesture: 'Crush it',
    tour: ['Research: how far can you shrink an AI agent?', '148,168 steps analysed for one paper'],
    story: {
      word: '148,168',
      scale: 'agent steps, each one labelled',
      problem: [
        'An AI model is billions of numbers. Quantization stores each one with fewer bits, so the model fits on a laptop or a phone. It is how most people run AI on their own machines.',
        'It is usually judged on whether the text still reads well. But an agent has to act: call a tool, wait, then call the next. How that skill falls apart is much less understood, so we measured it.',
      ],
      system: 'A controlled experiment: same tasks, same prompts, and one thing changed at a time, which is how hard the model has been squeezed.',
      stages: [
        { name: 'Open models', icon: 'robot', text: 'Five open models from two families: Qwen3, from 1.7 to 14 billion parameters, and IBM’s Granite. That shows what depends on size and what depends on design.' },
        { name: 'Quantize', icon: 'chip', text: 'Each model is compressed in steps from 8.5 bits per number down to 2.7, in GGUF, the format people really use on their own computers.' },
        { name: 'Agent tasks', icon: 'chat', text: 'Every version works through multi-turn tasks from a public benchmark (BFCL v4), where it must choose the right tools and call them in the right order. 58,215 turns in all.' },
        { name: 'Step labeller', icon: 'eye', text: 'We wrote a labeller that sorts every single step. Did it act, just talk, break the format, or stop halfway? An overall score hides all of that.' },
        { name: 'Findings', icon: 'chart', text: 'The failures fall into three clear patterns, and which one you get depends on the model. That tells an engineer what to check before shipping a small model.' },
      ],
      hard: [
        { title: 'It stops acting, politely', text: 'A crushed 4-billion-parameter Qwen3 does not produce nonsense. It answers in fluent prose and quietly skips 52% of the tool calls it needed.' },
        { title: 'It fumbles the format', text: 'The smallest model often tries to call the tool, then forgets to close the call. 59% of its missed turns were broken formatting.' },
        { title: 'Bigger and crushed can win', text: 'An 8-billion-parameter model squeezed hard beat a 4-billion one left almost untouched, while using less memory. That is a useful rule for anyone short on hardware.' },
      ],
      bars: [{ label: 'At 8 bits', show: '8.5%', v: 0.085 / 0.55 }, { label: 'At 2 bits', show: '52%', v: 0.52 / 0.55, hot: true }],
      outcome: 'Tool calls the model needed but skipped (Qwen3, 4 billion parameters)',
      results: [['3', 'distinct ways a small agent fails, named and measured'], ['15,900', 'full task runs'], ['Dec 2026', 'submitted to arXiv']],
      role: 'Joint work with Vaideeka Agrawal: experiment design, test harness, labelling, analysis and writing.',
      stack: 'llama.cpp, GGUF, Qwen3, Granite, BFCL v4, Python',
    },
    links: [],
  },
  {
    id: 'tracex', title: 'TraceX: Anti-Money Laundering & Fraud Detection', short: 'TraceX: Anti-Money Laundering', org: 'Winner, national hackathon run by Union Bank of India', spot: '#ff2d46',
    brag: '1st place in India',
    line: 'Follows money through a bank’s accounts, finds laundering rings, explains the evidence to an investigator and drafts the official report.',
    facts: [['1st', 'in India, iDEA Hackathon 2.0'], ['5', 'laundering patterns detected'], ['29', 'risk signals per account']],
    gesture: 'Follow the money',
    tour: ['Anti-money laundering, with evidence.', '1st in India at Union Bank’s hackathon'],
    story: {
      word: '5M+',
      scale: 'transactions in the benchmark we tested on',
      problem: [
        'Launderers do not move money once. They split it, bounce it through dozens of accounts and bring it back clean. Every single transfer looks ordinary.',
        'The crime is only visible in the shape of the whole network. Bank investigators piece that shape together by hand, one account at a time.',
      ],
      system: 'TraceX turns a bank’s transactions into a map, searches the map for the shapes that crime makes, and hands the investigator a case with evidence.',
      stages: [
        { name: 'Transactions', icon: 'db', text: 'Raw bank transactions are loaded and cleaned. A file of 6,000 goes from upload to finished alerts in about ten seconds.' },
        { name: 'Money graph', icon: 'graph', text: 'Accounts become points and transfers become arrows. Now “who paid whom, through whom” is a question a computer can answer.' },
        { name: 'Pattern detectors', icon: 'eye', text: 'Five detectors look for the classic tricks: long chains, money going in circles, amounts kept just under the reporting limit, sleeping accounts that suddenly wake up, and activity that does not fit the customer.' },
        { name: 'Risk scoring', icon: 'chip', text: 'Two machine learning models study 29 signals per account. Their view is combined with the patterns and the account’s place in the network into one score from 0 to 100.' },
        { name: 'AI investigator', icon: 'robot', text: 'An assistant answers questions about a case and must point to the transactions behind each answer. A privacy gate stops customer data leaking to the AI model.' },
        { name: 'Official report', icon: 'doc', text: 'When the case is ready, it drafts the suspicious-activity report a bank must send to the regulator, for the investigator to review.' },
      ],
      hard: [
        { title: 'AI a bank can trust', text: 'An AI that invents evidence is worse than none. Every answer is tied to real records, and fixed rules limit what the assistant may recommend.' },
        { title: 'Finding needles', text: 'In the benchmark, fewer than 1 transaction in 200 is laundering. One method alone drowns in false alarms, so we combined rules, machine learning and network analysis.' },
        { title: 'Explained, not just flagged', text: 'A score alone does not help an investigator. TraceX shows the path the money took, names the pattern and says why it matters.' },
      ],
      bars: [], prize: '#1',
      outcome: 'First place in India, iDEA Hackathon 2.0',
      results: [['1st', 'nationally, against top teams from across the country'], ['Union Bank', 'of India’s leadership saw us present it'], ['Global Fintech Fest', 'where we presented it']],
      role: 'Team of four. I built the AI layer: the model gateway and its tools, the evidence rules, the privacy gate, the investigation assistant and the automatic reports.',
      stack: 'Python, NetworkX graph analytics, XGBoost, Isolation Forest, LLM agents, FastAPI, Next.js',
    },
    links: [{ label: 'See the code', href: 'https://github.com/vedanshkap2692/TraceX_org' }],
  },
  {
    id: 'geostocks', title: 'Geopolitical Market Prediction', short: 'Geopolitical Market Prediction', org: 'Machine learning, personal project', aka: 'GEOSTOCKS', spot: '#ff8a00',
    brag: '67.6% right, a week ahead',
    line: 'Reads world events and news every day, and predicts which parts of the stock market will rise or fall over the next week.',
    facts: [['67.6%', 'accuracy, chip-makers’ shares'], ['7 days', 'ahead'], ['3', 'models in the ensemble']],
    gesture: 'Tap the planet',
    tour: ['Market prediction from world events.', '67.6% right on chip-makers, a week ahead'],
    story: {
      word: '7 DAYS',
      scale: 'is how far ahead it looks',
      problem: [
        'A port closes in one country and chip-makers’ shares fall in another. Markets react to the world, but the signal is spread over thousands of news stories a day.',
        'No person can read all of it, and most of it does not matter. The question is whether a model can learn which events move which industries.',
      ],
      system: 'Three kinds of data go in and one ranked forecast comes out: which industries should rise, which should fall, and why.',
      stages: [
        { name: 'World events', icon: 'globe', text: 'It collects events from GDELT, a public database that records news events around the world: protests, sanctions, conflicts, agreements.' },
        { name: 'News and economy', icon: 'doc', text: 'The mood of financial news is scored, then joined with market prices and economic data from the US Federal Reserve’s public database.' },
        { name: 'Model ensemble', icon: 'chip', text: 'XGBoost, LightGBM and logistic regression each make a forecast for every industry. Their combined vote is steadier than any one of them.' },
        { name: 'Honest testing', icon: 'shield', text: 'Walk-forward validation: the model only ever learns from the past and is graded on the weeks that follow. It never gets to peek at the future.' },
        { name: 'Dashboard', icon: 'chart', text: 'A web dashboard shows the forecasts and backtests. An LLM explains each one in plain words, and a chatbot answers questions about it.' },
      ],
      hard: [
        { title: 'No peeking', text: 'Most impressive market models cheat by accident, because tomorrow’s data leaks into today’s training. Every number here comes from dates the model had not seen.' },
        { title: 'Industries, not single shares', text: 'One company’s price is mostly noise. Forecasting a whole industry makes the effect of world events visible, and individual shares are ranked afterwards.' },
        { title: 'A forecast with reasons', text: 'A number with no reason is hard to trust. The system writes a short daily briefing that says what happened and why it should matter.' },
      ],
      bars: [{ label: 'Coin flip', show: '0.50', v: 0.5 / 0.8 }, { label: 'This model', show: '0.73', v: 0.731 / 0.8, hot: true }],
      outcome: 'Skill at telling rises from falls (AUC score, where 1 is perfect)',
      results: [['67.6%', 'accuracy on chip-makers’ shares, 7 days ahead'], ['167', 'automated tests'], ['Not', 'financial advice']],
      role: 'A solo project, from data pipelines and models to the dashboard.',
      stack: 'Python, XGBoost, LightGBM, GDELT, FRED, OpenRouter, Next.js',
    },
    links: [{ label: 'See the code', href: 'https://github.com/vedanshkap2692/GEOSTOCKS' }],
  },
]
