// What each project page says. Every line is written for someone who has never
// heard of Vedansh, FarMart or the jargon: say what the thing does first.
// Titles say what it is. Internal and repo names go in `aka`, nowhere else.

export interface Work {
  id: string
  title: string
  /** the field it belongs to, then where it was built */
  org: string
  /** the name it has on a resume or on GitHub */
  aka?: string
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
    id: 'rapidvoice', title: 'AI Phone Negotiator', org: 'Voice AI, in daily use at FarMart', aka: 'RapidVoice',
    brag: 'Calls suppliers and agrees a price. ~7,000 calls made.',
    line: 'An AI that phones farm-produce suppliers, negotiates the price in Hindi or English, and books the deal.',
    facts: [['~7,000', 'real phone calls made'], ['2,400+', 'suppliers called'], ['1.07 s', 'to start talking']],
    gesture: 'Pick up',
    tour: ['This AI phones suppliers and negotiates the price.', '~7,000 real calls, in Hindi and English'],
    how: {
      problem: 'FarMart buys farm produce from thousands of small suppliers across India. They would rather talk than tap an app, and no team can phone all of them every day.',
      built: [
        'I started it from an empty folder and took it to real calls: the AI that talks, the phone line it uses, and the tests that keep it honest.',
        'It looks up live prices during the call instead of memorising them, so the price it quotes is the current one.',
        'I raced four voice AI systems against each other (Google Gemini Live, OpenAI, ElevenLabs and Sarvam) and picked the fastest.',
      ],
      result: 'I tested the redesign on 4,142 real calls: 27% more suppliers stayed for a proper conversation. A second version now phones 100 market traders a day to collect prices.',
      stack: 'Python, Gemini Live, WebSockets, Postgres, AWS',
    },
    links: [],
  },
  {
    id: 'rapidingest', title: 'WhatsApp Auction AI', org: 'AI agent, in daily use at FarMart', aka: 'RapidIngest',
    brag: 'Reads messy price messages and puts them on sale.',
    line: 'Suppliers send their prices on WhatsApp as photos, forwards and half-sentences. This AI reads them and lists them in a live auction.',
    facts: [['97.7%', 'of prices caught, up from 66.5%'], ['100%', 'of bad prices blocked in testing'], ['3 min', 'typically, from message to auction']],
    gesture: 'Send a flood',
    tour: ['This one turns messy WhatsApp messages into live auctions.', '97.7% of prices caught, up from 66.5%'],
    how: {
      problem: 'A supplier’s price might be a blurry photo or three words. Miss it and the sale is lost. Misread it and a wrong price goes live.',
      built: [
        'An AI agent that reads each message, whatever shape it arrives in, and works out the price.',
        'Strict checks that every price must pass before it goes live. The AI handles the language; fixed rules guard the money.',
        'A record of every decision, so anyone can see why a price was listed or stopped.',
      ],
      result: 'In testing it caught 97.7% of prices, up from 66.5%, and blocked every bad one. On messages it had never seen, it caught 94.2% and still blocked every bad one. Reading a message costs about 1.3 US cents.',
      stack: 'Python, LLM agents, tool calling, rule engines, Postgres',
    },
    links: [],
  },
  {
    id: 'document-ai', title: 'Paperwork Autopilot', org: 'Document AI, in daily use at FarMart',
    brag: 'Files a claim in 20 minutes. By hand it took 43 hours.',
    line: 'Buyers email claims as PDFs, photos and spreadsheets. This AI reads each one, matches it to the right delivery and files it.',
    facts: [['20 min', 'to file a claim, down from 43 hours'], ['₹1 crore+', 'of claims filed automatically'], ['91%', 'of invoices processed without a person']],
    gesture: 'Hold to devour',
    tour: ['This one eats paperwork.', 'Claims filed in 20 minutes, down from 43 hours'],
    how: {
      problem: 'When a delivery arrives short or damaged, the buyer pays less and emails a claim: a PDF, a photo, a spreadsheet, sometimes just a paragraph. Someone had to read and retype every one.',
      built: [
        'A system that reads a claim in any format, finds the delivery it belongs to and sends it for approval.',
        'Smarter invoice checks, which took automatic processing from 73% to 91%, a company record.',
        'A fraud check that spots the same receipt being used twice, even when the photo has been re-saved.',
      ],
      result: 'More than ₹1 crore (10 million rupees) of claims filed automatically. A claim now takes about 20 minutes to file. By hand it took 43 hours. The fraud check compares every receipt with over a million past ones.',
      stack: 'Python, multimodal LLMs, email ingestion, rule engines',
    },
    links: [],
  },
  {
    id: 'below-four-bits', title: 'How Small Can AI Get?', org: 'AI research paper, with Vaideeka Agrawal', aka: 'Below Four Bits',
    brag: 'Research into the point where a shrunken AI breaks.',
    line: 'A smaller AI is cheaper to run, until it stops doing its job. We measured where that happens.',
    facts: [['85', 'model setups tested'], ['148,168', 'AI steps checked'], ['52%', 'of needed actions skipped at the smallest size']],
    gesture: 'Crush it',
    tour: ['Then I crushed an AI to find out when it breaks.', '148,168 steps checked for one research paper'],
    how: {
      problem: 'An AI model is a huge pile of numbers. Store each number less precisely and the model gets smaller and cheaper, but at some point it forgets how to act.',
      built: [
        'We took five open AI models and shrank each one in steps, down to about a third of its starting size.',
        'We gave every version multi-step jobs that need tools, such as looking something up, and checked every step it took.',
      ],
      result: 'Crushed too far, a small AI stops acting and just chats. One skipped 52% of the actions it needed, against 8.5% before. The useful surprise: a bigger model crushed hard can beat a smaller one left alone, on less memory. Submitted to arXiv, December 2026.',
      stack: 'llama.cpp, GGUF quantization, Qwen3, Granite, BFCL, Python',
    },
    links: [],
  },
  {
    id: 'tracex', title: 'Dirty Money Detector', org: 'Fraud detection, winner of a national banking hackathon', aka: 'TraceX',
    brag: 'Catches money launderers. 1st in India.',
    line: 'Money launderers pass cash through chains of accounts to hide where it came from. This finds the chain and explains it to the bank.',
    facts: [['1st', 'in India, at Union Bank’s hackathon'], ['5', 'laundering tricks it recognises'], ['29', 'clues checked on every account']],
    gesture: 'Follow the money',
    tour: ['This one hunts money launderers.', '1st in India at Union Bank’s hackathon'],
    how: {
      problem: 'Dirty money hops between dozens of accounts until nobody can follow it. Bank investigators trace those hops by hand.',
      built: [
        'Our team of four turned bank transactions into a map, then taught it the classic tricks, such as sending money in a circle or splitting it into small amounts.',
        'I built the AI layer: an assistant for investigators that must show its evidence, and a gate that stops customer data leaking out.',
        'It also drafts the report a bank has to send to the regulator.',
      ],
      result: 'First place nationally at iDEA Hackathon 2.0, run by Union Bank of India. We presented it to the bank’s leadership and at Global Fintech Fest.',
      stack: 'Python, graph analytics, XGBoost, Isolation Forest, FastAPI',
    },
    links: [{ label: 'See the code', href: 'https://github.com/vedanshkap2692/TraceX_org' }],
  },
  {
    id: 'geostocks', title: 'Market Forecaster', org: 'Machine learning, personal project', aka: 'GEOSTOCKS',
    brag: 'Reads world events, predicts which shares move.',
    line: 'A port closes in one country and chip-makers’ shares fall in another. This reads world news and predicts which shares will move.',
    facts: [['67.6%', 'of chip-share forecasts right'], ['7 days', 'ahead'], ['3', 'models vote on each forecast']],
    gesture: 'Tap the planet',
    tour: ['This one reads world news and predicts the market.', '67.6% right on chip-makers’ shares, a week ahead'],
    how: {
      problem: 'Events in one place move markets in another. The link is real, but it is buried in thousands of news stories a day.',
      built: [
        'A system that collects world events, the mood of the news and economic data.',
        'Three prediction models that vote on which parts of the stock market will rise or fall.',
        'A dashboard that shows the forecasts.',
      ],
      result: 'For chip-makers’ shares, a week ahead, it was right 67.6% of the time, always tested on later dates than the ones it learned from. Not financial advice.',
      stack: 'Python, XGBoost, LightGBM, GDELT, Next.js',
    },
    links: [{ label: 'See the code', href: 'https://github.com/vedanshkap2692/GEOSTOCKS' }],
  },
]
