// The About page, in the order a stranger wants it.

export const glance: [string, string][] = [
  ['Now', 'Running AI and data science at FarMart'],
  ['Best at', 'Voice AI, LLM agents, document AI'],
  ['Studied', 'B.Tech, IIT Bhilai'],
  ['Based in', 'Gurugram, India'],
]

export const wins: [string, string, string?][] = [
  ['1st in India', 'iDEA Hackathon 2.0, run by Union Bank of India. We built a system that catches money launderers.', '/projects/tracex'],
  ['Top 0.5%', 'Amazon ML Challenge: rank 334 out of 66,800.'],
  ['Winner', 'Hack-A-Sol 2024, IIIT Raipur. We predicted which roads a city should build.'],
  ['Physics', 'International Physics Olympiad cohort of 2020, and a KVPY fellow. This is why the site has a black hole.'],
]

export const skills: [string, string][] = [
  ['Voice AI', 'Real-time phone agents, speech, telephony, Gemini Live'],
  ['LLM agents', 'Tool calling, RAG, evals and guardrails, LangGraph, DSPy'],
  ['Documents and vision', 'Reading PDFs, photos and video. YOLO, OpenCV, LoRA'],
  ['Machine learning', 'PyTorch, XGBoost, forecasting, A/B testing'],
  ['Shipping it', 'Python, FastAPI, Postgres, Docker, Kubernetes, AWS'],
]

export const jobs: { where: string; what: string; when: string; did: string[] }[] = [
  {
    where: 'FarMart', what: 'Data Scientist, running AI and data science', when: 'Aug 2025 to now',
    did: [
      'FarMart trades farm produce across India. I decide what we build with AI, build it, and run it.',
      'That includes [an AI that phones suppliers](/projects/rapidvoice), [one that reads WhatsApp prices](/projects/rapidingest) and [one that files paperwork](/projects/document-ai).',
      'Joined as an intern in August 2025, full-time from January 2026.',
    ],
  },
  { where: 'Matrice AI', what: 'Machine learning intern, computer vision', when: 'May to Jul 2025', did: ['Put 20+ AI models that understand video into production, and made them respond twice as fast.'] },
  { where: 'Tech Mahindra', what: 'Machine learning intern', when: 'May to Jun 2025', did: ['Built an AI that checks banking documents hundreds of pages long against compliance rules.'] },
  { where: 'IIT Bombay (TIH-IoT)', what: 'Research fellow, computer vision', when: 'Mar 2023 to Jan 2024', did: ['Captained a computer vision research project from start to delivery.'] },
]

export const also: { name: string; what: string; href: string }[] = [
  { name: 'Eve AI', what: 'A team of AI agents that researches, writes and illustrates a technical blog post.', href: 'https://github.com/vedanshkap2692/Blog-Planner-Agent' },
  { name: 'Road predictor', what: 'Predicts which roads are worth building, with 85% accuracy. Won Hack-A-Sol 2024.', href: 'https://github.com/vedanshkap2692/Road_connectivity_Hackasol' },
  { name: 'Legal chatbot', what: 'Upload a legal PDF, ask it questions, get reasoned answers.', href: 'https://github.com/vedanshkap2692/legal-chat-bot-RAG-LLM' },
]
