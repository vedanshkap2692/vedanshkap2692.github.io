// The landing's title slide, and the contact links that close the About page.

import type { Text } from '../lang'

export const site: { name: string; caption: Text; place: Text; email: string; links: { label: string; href: string }[] } = {
  name: 'Vedansh Kapoor',
  caption: 'I run the AI & Data Science vertical at FarMart',
  place: 'Voice agents · LLM pipelines · Gurugram, India',
  email: 'vedanshkapoor123@gmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vedansh-kapoor' },
    { label: 'GitHub', href: 'https://github.com/vedanshkap2692' },
    { label: 'A real call', href: 'https://d1aejael7vkfec.cloudfront.net/ds/media/2026/12/11/511189c8-684a-49f2-b73d-af3cb5d13f48_rapidvoice-bridge-677a744d-8294-42c4-9750-1f60e0d24bcf-d16ccd30-a97e-467d-88e6-8f453b64b595.mp3' },
  ],
}
