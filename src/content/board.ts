// Prints pinned on the About corkboard: two rows of three.

export type Photo = { src?: string; full?: string; caption?: string }

const p = (n: string, caption: string): Photo => ({ src: `/board/${n}.svg`, full: `/board/${n}.svg`, caption })

export const photos: Photo[] = [
  p('hackathon', 'iDEA 2.0 · 1st, nationally'),
  p('gff', 'Global Fintech Fest'),
  p('iphO', 'IPhO cohort 2020'),
  p('amazon', 'Amazon ML · top 0.5%'),
  p('football', 'Sunday league legend*'),
  p('anime', 'Currently rewatching'),
]
