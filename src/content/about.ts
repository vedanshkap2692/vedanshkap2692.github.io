// The About page, in the order a stranger wants it.

export const glance: [string, string][] = [
  ['Now', 'I own AI and data science at FarMart'],
  ['Best at', 'AI that talks, reads and acts on its own'],
  ['Studied', 'Engineering (B.Tech), IIT Bhilai'],
  ['Based in', 'Gurugram, India'],
]

export const wins: [string, string, string?][] = [
  ['1st in India', 'iDEA Hackathon 2.0, run by Union Bank of India. We built a system that helps banks catch money launderers.', '/projects/tracex'],
  ['Top 0.5%', 'Amazon’s machine learning challenge: rank 334 out of 66,800.'],
  ['Winner', 'Hack-A-Sol 2024, an all-India hackathon at IIIT Raipur. We predicted which roads a city should build.'],
  ['Physics', 'International Physics Olympiad cohort 2020, and KVPY, India’s national science fellowship. This is why the site has a black hole.'],
]

export const skills: [string, string][] = [
  ['Voice AI', 'AI that holds a live phone call. Gemini Live, WebSockets, telephony.'],
  ['AI agents', 'AI that does a job from start to finish, with checks on what it may do. LLM tool calling, RAG, evals, LangGraph, DSPy.'],
  ['Documents and vision', 'AI that reads PDFs, photos and video. Multimodal LLMs, YOLO, OpenCV, LoRA.'],
  ['Predictions', 'Forecasts, and experiments that prove what works. PyTorch, XGBoost, A/B testing.'],
  ['Running it for real', 'Getting it live and keeping it up. Python, FastAPI, Postgres, Docker, Kubernetes, AWS.'],
]

export const jobs: { where: string; what: string; when: string; did: string[] }[] = [
  {
    where: 'FarMart', what: 'Data Scientist, owner of AI and data science', when: 'Aug 2025 to now',
    did: [
      'FarMart trades farm produce across India. I own its AI from end to end: deciding what to build, building it and running it.',
      'That includes [an AI that negotiates by phone](/projects/rapidvoice), [one that turns WhatsApp messages into auctions](/projects/rapidingest) and [one that files paperwork](/projects/document-ai).',
      'Joined as an intern in August 2025, full-time from January 2026.',
    ],
  },
  { where: 'Matrice AI', what: 'Machine learning intern, computer vision', when: 'May to Jul 2025', did: ['Put 20+ AI vision models to work in security, healthcare and farming, and cut the wait for video results in half.'] },
  { where: 'Tech Mahindra', what: 'Machine learning intern', when: 'May to Jun 2025', did: ['Built an AI that reads banking documents hundreds of pages long and flags fraud and broken rules.'] },
  { where: 'IIT Bombay (TIH-IoT)', what: 'Research fellow, computer vision', when: 'Mar 2023 to Jan 2024', did: ['Captained a computer vision research project from start to delivery.'] },
]

export const also: { name: string; what: string; href: string }[] = [
  { name: 'AI blog writer', what: 'A team of AI agents that researches, writes and illustrates a technical article.', href: 'https://github.com/vedanshkap2692/Blog-Planner-Agent' },
  { name: 'Road planner', what: 'Predicts which roads are worth building, with 85% accuracy. Won Hack-A-Sol 2024.', href: 'https://github.com/vedanshkap2692/Road_connectivity_Hackasol' },
  { name: 'Legal document assistant', what: 'Upload a legal PDF, ask it questions, get reasoned answers.', href: 'https://github.com/vedanshkap2692/legal-chat-bot-RAG-LLM' },
]
