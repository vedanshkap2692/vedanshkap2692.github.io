// Typed onto the typewriter's sheet, newest first.
// [text](/projects/<id>) in a bullet links to that project's tray.

import type { Text } from '../lang'

export type Job = {
  company: Text
  url: string
  role: Text
  place: Text
  start: string
  end: string
  bullets: Text[]
}

export const experience: Job[] = [
  {
    company: 'FarMart',
    url: 'https://www.farmart.co',
    role: 'Data Scientist · owns the AI & Data Science vertical',
    place: 'Gurugram',
    start: 'Jan 2026',
    end: 'Present',
    bullets: [
      'Run the AI & DS function end to end: roadmap, architecture calls, reviews, and the code itself. FarMart closed a $35M Series C along the way.',
      'Built [RapidVoice](/projects/rapidvoice), a Hindi/English voice agent on ~7,000 production calls; a 4,142-call A/B lifted engaged calls 22.5% → 28.5%.',
      'Built [RapidIngest v2](/projects/rapidingest) (recall 66.5% → 97.7%, 100% bad rates blocked) and [document AI](/projects/document-ai) that files ₹1 Cr+ of deductions in ~20 minutes instead of 43 hours.',
    ],
  },
  {
    company: 'FarMart',
    url: 'https://www.farmart.co',
    role: 'Data Scientist Intern',
    place: 'Gurugram',
    start: 'Aug 2025',
    end: 'Dec 2025',
    bullets: [
      'Shipped a lead-generation service that turns WhatsApp buyer messages into structured leads, removing 100% of the manual work.',
      'Built DSPy extraction pipelines with MIPROv2 and GEPA optimizers, and a planner–executor multi-agent system.',
    ],
  },
  {
    company: 'Tech Mahindra',
    url: 'https://www.techmahindra.com',
    role: 'Machine Learning Engineer Intern',
    place: 'India',
    start: 'May 2025',
    end: 'Jun 2025',
    bullets: ['Document intelligence for banking compliance on multi-hundred-page PDFs: grounded retrieval and context pruning, 85% reliable detection in production.'],
  },
  {
    company: 'Matrice AI',
    url: 'https://www.matrice.ai',
    role: 'ML Engineer Intern · Computer Vision',
    place: 'Remote',
    start: 'May 2025',
    end: 'Jul 2025',
    bullets: ['Deployed 20+ production vision models with LoRA/PEFT; async video pipelines cut inference latency 50%.'],
  },
  {
    company: 'TIH-IoT, IIT Bombay',
    url: 'https://www.iitb.ac.in',
    role: 'Research Fellow · Computer Vision (Project Captain)',
    place: 'Mumbai',
    start: 'Mar 2023',
    end: 'Jan 2024',
    bullets: ['Computer-vision research project, delivered and closed out.'],
  },
]

// Typed under the jobs on the same sheet.
export type School = { school: Text; degree: Text; start: string; end: string }

export const education: School[] = [
  { school: 'Indian Institute of Technology Bhilai', degree: 'B.Tech · CGPA 8.0', start: 'Oct 2022', end: 'May 2026' },
]
